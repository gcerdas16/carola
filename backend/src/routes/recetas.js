const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/recetasController');

router.get('/', ctrl.listar);
router.get('/:id', ctrl.obtener);
router.post('/', ctrl.crear);
router.put('/:id', ctrl.actualizar);
router.delete('/:id', ctrl.eliminar);

router.post('/:id/ingredientes', ctrl.agregarIngrediente);
router.put('/:id/ingredientes/:ingredienteId', ctrl.actualizarIngrediente);
router.delete('/:id/ingredientes/:ingredienteId', ctrl.eliminarIngrediente);

module.exports = router;
