const prisma = require('../lib/prisma');

const resumen = async (req, res) => {
  try {
    const recetas = await prisma.receta.findMany({
      where: { activa: true },
      include: {
        ingredientes: {
          include: { ingrediente: true },
        },
      },
    });

    const totalIngredientes = await prisma.ingrediente.count();

    const recetasConCostos = recetas.map((receta) => {
      const costo = receta.ingredientes.reduce(
        (sum, ri) => sum + ri.cantidad * ri.ingrediente.costoPorUnidad,
        0
      );
      const precioVenta = costo / (1 - receta.margen);
      return { ...receta, costoTotal: costo, precioVenta };
    });

    const totalRecetas = recetasConCostos.length;
    const costoPromedio =
      totalRecetas > 0
        ? recetasConCostos.reduce((s, r) => s + r.costoTotal, 0) / totalRecetas
        : 0;
    const precioPromedio =
      totalRecetas > 0
        ? recetasConCostos.reduce((s, r) => s + r.precioVenta, 0) / totalRecetas
        : 0;
    const margenPromedio =
      totalRecetas > 0
        ? recetasConCostos.reduce((s, r) => s + r.margen, 0) / totalRecetas
        : 0;

    res.json({
      totalRecetas,
      totalIngredientes,
      costoPromedio: Number(costoPromedio.toFixed(2)),
      precioPromedio: Number(precioPromedio.toFixed(2)),
      margenPromedio: Number((margenPromedio * 100).toFixed(1)),
    });
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener resumen' });
  }
};

module.exports = { resumen };
