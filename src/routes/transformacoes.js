const router = require('express').Router();
const auth = require('../middlewares/auth');
const c = require('../controllers/transformacoesController');

router.get('/', c.listar);
router.get('/:id', c.buscarPorId);
router.post('/', auth, c.criar);
router.put('/:id', auth, c.atualizar);
router.delete('/:id', auth, c.deletar);

module.exports = router;
