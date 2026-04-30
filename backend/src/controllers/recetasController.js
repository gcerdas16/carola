const prisma = require('../lib/prisma');

const includeIngredientes = {
  ingredientes: {
    include: { ingrediente: true },
  },
};

function calcularCosto(receta) {
  const costo = receta.ingredientes.reduce((sum, ri) => {
    return sum + ri.cantidad * ri.ingrediente.costoPorUnidad;
  }, 0);
  const precioVenta = costo / (1 - receta.margen);
  return {
    ...receta,
    costoTotal: Number(costo.toFixed(4)),
    precioVenta: Number(precioVenta.toFixed(2)),
  };
}

const listar = async (req, res) => {
  try {
    const recetas = await prisma.receta.findMany({
      include: includeIngredientes,
      orderBy: { nombre: 'asc' },
    });
    res.json(recetas.map(calcularCosto));
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener recetas' });
  }
};

const obtener = async (req, res) => {
  try {
    const receta = await prisma.receta.findUnique({
      where: { id: Number(req.params.id) },
      include: includeIngredientes,
    });
    if (!receta) return res.status(404).json({ error: 'Receta no encontrada' });
    res.json(calcularCosto(receta));
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener receta' });
  }
};

const crear = async (req, res) => {
  try {
    const { nombre, categoria, descripcion, margen } = req.body;
    if (!nombre || !categoria) {
      return res.status(400).json({ error: 'nombre y categoria son requeridos' });
    }
    const receta = await prisma.receta.create({
      data: {
        nombre,
        categoria,
        ...(descripcion !== undefined && { descripcion }),
        ...(margen !== undefined && { margen: Number(margen) }),
      },
      include: includeIngredientes,
    });
    res.status(201).json(calcularCosto(receta));
  } catch (error) {
    res.status(500).json({ error: 'Error al crear receta' });
  }
};

const actualizar = async (req, res) => {
  try {
    const { nombre, categoria, descripcion, margen, activa } = req.body;
    const receta = await prisma.receta.update({
      where: { id: Number(req.params.id) },
      data: {
        ...(nombre !== undefined && { nombre }),
        ...(categoria !== undefined && { categoria }),
        ...(descripcion !== undefined && { descripcion }),
        ...(margen !== undefined && { margen: Number(margen) }),
        ...(activa !== undefined && { activa }),
      },
      include: includeIngredientes,
    });
    res.json(calcularCosto(receta));
  } catch (error) {
    if (error.code === 'P2025') return res.status(404).json({ error: 'Receta no encontrada' });
    res.status(500).json({ error: 'Error al actualizar receta' });
  }
};

const eliminar = async (req, res) => {
  try {
    await prisma.receta.delete({ where: { id: Number(req.params.id) } });
    res.status(204).send();
  } catch (error) {
    if (error.code === 'P2025') return res.status(404).json({ error: 'Receta no encontrada' });
    res.status(500).json({ error: 'Error al eliminar receta' });
  }
};

const agregarIngrediente = async (req, res) => {
  try {
    const { ingredienteId, cantidad } = req.body;
    if (!ingredienteId || cantidad === undefined) {
      return res.status(400).json({ error: 'ingredienteId y cantidad son requeridos' });
    }
    await prisma.recetaIngrediente.create({
      data: {
        recetaId: Number(req.params.id),
        ingredienteId: Number(ingredienteId),
        cantidad: Number(cantidad),
      },
    });
    const receta = await prisma.receta.findUnique({
      where: { id: Number(req.params.id) },
      include: includeIngredientes,
    });
    res.json(calcularCosto(receta));
  } catch (error) {
    if (error.code === 'P2002') return res.status(409).json({ error: 'El ingrediente ya existe en esta receta' });
    res.status(500).json({ error: 'Error al agregar ingrediente' });
  }
};

const actualizarIngrediente = async (req, res) => {
  try {
    const { cantidad } = req.body;
    await prisma.recetaIngrediente.updateMany({
      where: {
        recetaId: Number(req.params.id),
        ingredienteId: Number(req.params.ingredienteId),
      },
      data: { cantidad: Number(cantidad) },
    });
    const receta = await prisma.receta.findUnique({
      where: { id: Number(req.params.id) },
      include: includeIngredientes,
    });
    res.json(calcularCosto(receta));
  } catch (error) {
    res.status(500).json({ error: 'Error al actualizar ingrediente de receta' });
  }
};

const eliminarIngrediente = async (req, res) => {
  try {
    await prisma.recetaIngrediente.deleteMany({
      where: {
        recetaId: Number(req.params.id),
        ingredienteId: Number(req.params.ingredienteId),
      },
    });
    const receta = await prisma.receta.findUnique({
      where: { id: Number(req.params.id) },
      include: includeIngredientes,
    });
    res.json(calcularCosto(receta));
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar ingrediente de receta' });
  }
};

module.exports = {
  listar, obtener, crear, actualizar, eliminar,
  agregarIngrediente, actualizarIngrediente, eliminarIngrediente,
};
