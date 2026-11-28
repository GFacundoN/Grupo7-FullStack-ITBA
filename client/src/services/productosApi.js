// Cliente de la API de productos (dueño: Facundo). Firmas acordadas con el
// equipo: obtenerProductos, obtenerProducto, crearProducto, actualizarProducto,
// eliminarProducto. Revisado para el catálogo, el detalle y el borrado.
const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api'

// Devuelve el JSON de la respuesta o tira un Error con el mensaje de la API
// y el status HTTP en error.status. El catálogo de productos usa { "error": "..." };
// el contrato nuevo de auth/pedidos (sprint 7-8) usa { "message": "..." }. Se
// acepta cualquiera de los dos para no romper ninguno de los dos routers.
export async function pedir(ruta, opciones) {
  let respuesta
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, opciones)
  } catch {
    throw new Error('No se pudo conectar con el servidor.')
  }

  const datos = await respuesta.json().catch(() => null)

  if (!respuesta.ok) {
    const error = new Error(datos?.message ?? datos?.error ?? `Error ${respuesta.status}`)
    error.status = respuesta.status
    throw error
  }
  return datos
}

export function conBody(metodo, datos) {
  return {
    method: metodo,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos),
  }
}

export function conSesion(token, opciones = {}) {
  return { ...opciones, headers: { ...opciones.headers, Authorization: `Bearer ${token}` } }
}

export const obtenerProductos = () => pedir('/productos')
export const obtenerProducto = (id) => pedir(`/productos/${id}`)
export const crearProducto = (datos, token) =>
  pedir('/productos', conSesion(token, conBody('POST', datos)))
export const actualizarProducto = (id, datos, token) =>
  pedir(`/productos/${id}`, conSesion(token, conBody('PUT', datos)))
export const eliminarProducto = (id, token) =>
  pedir(`/productos/${id}`, conSesion(token, { method: 'DELETE' }))
