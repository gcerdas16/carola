const prisma = require('../lib/prisma');

const listar = async (req, res) => {
  try {
    const ingredientes = await prisma.ingrediente.findMany({
      orderBy: { nombre: 'asc' },
    });
    res.json(ingredientes);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener ingredientes' });
  }
};

const obtener = async (req, res) => {
  try {
    const ingrediente = await prisma.ingrediente.findUnique({
      where: { id: Number(req.params.id) },
    });
    if (!ingrediente) return res.status(404).json({ error: 'Ingrediente no encontrado' });
    res.json(ingrediente);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener ingrediente' });
  }
};

const crear = async (req, res) => {
  try {
    const { nombre, unidad, costoPorUnidad } = req.body;
    if (!nombre || !unidad || costoPorUnidad === undefined) {
      return res.status(400).json({ error: 'nombre, unidad y costoPorUnidad son requeridos' });
    }
    const ingrediente = await prisma.ingrediente.create({
      data: { nombre, unidad, costoPorUnidad: Number(costoPorUnidad) },
    });
    res.status(201).json(ingrediente);
  } catch (error) {
    res.status(500).json({ error: 'Error al crear ingrediente' });
  }
};

const actualizar = async (req, res) => {
  try {
    const { nombre, unidad, costoPorUnidad } = req.body;
    const ingrediente = await prisma.ingrediente.update({
      where: { id: Number(req.params.id) },
      data: {
        ...(nombre !== undefined && { nombre }),
        ...(unidad !== undefined && { unidad }),
        ...(costoPorUnidad !== undefined && { costoPorUnidad: Number(costoPorUnidad) }),
      },
    });
    res.json(ingrediente);
  } catch (error) {
    if (error.code === 'P2025') return res.status(404).json({ error: 'Ingrediente no encontrado' });
    res.status(500).json({ error: 'Error al actualizar ingrediente' });
  }
};

const eliminar = async (req, res) => {
  try {
    await prisma.ingrediente.delete({ where: { id: Number(req.params.id) } });
    res.status(204).send();
  } catch (error) {
    if (error.code === 'P2025') return res.status(404).json({ error: 'Ingrediente no encontrado' });
    res.status(500).json({ error: 'Error al eliminar ingrediente' });
  }
};

module.exports = { listar, obtener, crear, actualizar, eliminar };
