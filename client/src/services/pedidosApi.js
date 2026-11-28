import { conBody, conSesion, pedir } from './productosApi.js'

export async function crearPedido(productos, token) {
  const { pedido } = await pedir('/pedidos', conSesion(token, conBody('POST', { productos })))
  return pedido
}

export async function obtenerMisPedidos(token) {
  const { pedidos } = await pedir('/pedidos/mis-pedidos', conSesion(token))
  return pedidos
}
