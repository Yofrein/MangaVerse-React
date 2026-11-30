const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8089/api';
let refreshEnCurso = null;

async function renovarTokenSiNecesario() {
    const token = localStorage.getItem('tokenMangaVerse');
    if (!token) return;

    let expiracion;
    try {
        const segmento = token.split('.')[1];
        if (!segmento) throw new Error();
        const base64 = segmento.replace(/-/g, '+').replace(/_/g, '/');
        const payload = JSON.parse(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')));
        expiracion = Number(payload.exp) * 1000;
        if (!Number.isFinite(expiracion)) throw new Error();
    } catch {
        localStorage.removeItem('tokenMangaVerse');
        localStorage.removeItem('rolMangaVerse');
        localStorage.removeItem('usuarioMangaVerse');
        throw new Error('La sesión no es válida. Inicia sesión nuevamente.');
    }

    if (expiracion - Date.now() > 60000) return;
    if (!refreshEnCurso) {
        refreshEnCurso = fetch(`${API_URL}/auth/refresh`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${token}` },
        })
            .then(manejarRespuesta)
            .then((respuesta) => {
                if (!respuesta?.token) {
                    throw new Error('El servidor no devolvió un token renovado.');
                }
                localStorage.setItem('tokenMangaVerse', respuesta.token);
            })
            .catch((error) => {
                localStorage.removeItem('tokenMangaVerse');
                localStorage.removeItem('rolMangaVerse');
                localStorage.removeItem('usuarioMangaVerse');
                throw error;
            })
            .finally(() => {
                refreshEnCurso = null;
            });
    }
    await refreshEnCurso;
}

async function obtenerHeaders(conAuth = false) {
    if (conAuth) await renovarTokenSiNecesario();
    const headers = {
        'Content-Type': 'application/json',
    };
    if (conAuth) {
        const token = localStorage.getItem('tokenMangaVerse');
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
    }
    return headers;
}

async function manejarRespuesta(response) {
    const texto = await response.text();
    let data = null;
    if (texto) {
        try {
            data = JSON.parse(texto);
        } catch {
            if (response.ok) {
                throw new Error('El servidor devolvió una respuesta JSON inválida.');
            }
        }
    }

    if (!response.ok) {
        const mensaje = data?.error || data?.mensaje || `Error HTTP ${response.status}`;
        const error = new Error(mensaje);
        error.status = response.status;
        throw error;
    }
    return data;
}

// ==================== AUTENTICACIÓN ====================
export async function loginApi(username, password) {
    const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: await obtenerHeaders(false),
        body: JSON.stringify({ username, password }),
    });
    return manejarRespuesta(res); // Devuelve { token, username, rol }
}

export async function registerApi(datosUsuario) {
    const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: await obtenerHeaders(false),
        body: JSON.stringify(datosUsuario),
    });
    return manejarRespuesta(res);
}

export async function obtenerMiCuentaApi() {
    const res = await fetch(`${API_URL}/auth/me`, {
        method: 'GET',
        headers: await obtenerHeaders(true),
    });
    return manejarRespuesta(res);
}

export async function actualizarMiCuentaApi(datos) {
    const res = await fetch(`${API_URL}/auth/me`, {
        method: 'PUT',
        headers: await obtenerHeaders(true),
        body: JSON.stringify(datos),
    });
    return manejarRespuesta(res);
}

export async function cambiarContrasenaApi(datos) {
    const res = await fetch(`${API_URL}/auth/change-password`, {
        method: 'PUT',
        headers: await obtenerHeaders(true),
        body: JSON.stringify(datos),
    });
    return manejarRespuesta(res);
}

// ==================== PRODUCTOS (CRUD) ====================
export async function obtenerProductosApi() {
    const res = await fetch(`${API_URL}/productos`, {
        method: 'GET',
        headers: await obtenerHeaders(false),
    });
    return manejarRespuesta(res);
}

export async function crearProductoApi(producto) {
    const res = await fetch(`${API_URL}/productos`, {
        method: 'POST',
        headers: await obtenerHeaders(true),
        body: JSON.stringify(producto),
    });
    return manejarRespuesta(res);
}

export async function actualizarProductoApi(id, producto) {
    const res = await fetch(`${API_URL}/productos/${id}`, {
        method: 'PUT',
        headers: await obtenerHeaders(true),
        body: JSON.stringify(producto),
    });
    return manejarRespuesta(res);
}

export async function eliminarProductoApi(id) {
    const res = await fetch(`${API_URL}/productos/${id}`, {
        method: 'DELETE',
        headers: await obtenerHeaders(true),
    });
    return manejarRespuesta(res);
}

// ==================== PEDIDOS ====================
export async function crearPedidoApi(pedido) {
    const res = await fetch(`${API_URL}/pedidos`, {
        method: 'POST',
        headers: await obtenerHeaders(true),
        body: JSON.stringify(pedido),
    });
    return manejarRespuesta(res);
}

export async function obtenerPedidosUsuarioApi(username) {
    const res = await fetch(`${API_URL}/pedidos/usuario/${encodeURIComponent(username)}`, {
        method: 'GET',
        headers: await obtenerHeaders(true),
    });
    return manejarRespuesta(res);
}

export async function obtenerTodosLosPedidosApi() {
    const res = await fetch(`${API_URL}/pedidos`, {
        method: 'GET',
        headers: await obtenerHeaders(true),
    });
    return manejarRespuesta(res);
}

export async function actualizarEstadoPedidoApi(id, estado) {
    const res = await fetch(`${API_URL}/pedidos/${id}/estado`, {
        method: 'PUT',
        headers: await obtenerHeaders(true),
        body: JSON.stringify({ estado }),
    });
    return manejarRespuesta(res);
}

// ==================== CUPONES ====================
export async function obtenerCuponesApi() {
    const res = await fetch(`${API_URL}/cupones`, {
        method: 'GET',
        headers: await obtenerHeaders(true),
    });
    return manejarRespuesta(res);
}

export async function crearCuponApi(cupon) {
    const res = await fetch(`${API_URL}/cupones`, {
        method: 'POST',
        headers: await obtenerHeaders(true),
        body: JSON.stringify(cupon),
    });
    return manejarRespuesta(res);
}

export async function actualizarCuponApi(id, cupon) {
    const res = await fetch(`${API_URL}/cupones/${id}`, {
        method: 'PUT',
        headers: await obtenerHeaders(true),
        body: JSON.stringify(cupon),
    });
    return manejarRespuesta(res);
}

export async function eliminarCuponApi(id) {
    const res = await fetch(`${API_URL}/cupones/${id}`, {
        method: 'DELETE',
        headers: await obtenerHeaders(true),
    });
    return manejarRespuesta(res);
}

export async function validarCuponApi(codigo, subtotal) {
    const res = await fetch(`${API_URL}/cupones/validar`, {
        method: 'POST',
        headers: await obtenerHeaders(false),
        body: JSON.stringify({ codigo, subtotal }),
    });
    return manejarRespuesta(res);
}

// ==================== USUARIOS ADMIN ====================
export async function obtenerUsuariosApi() {
    const res = await fetch(`${API_URL}/usuarios`, {
        method: 'GET',
        headers: await obtenerHeaders(true),
    });
    return manejarRespuesta(res);
}

export async function actualizarUsuarioApi(id, datos) {
    const res = await fetch(`${API_URL}/usuarios/${id}`, {
        method: 'PUT',
        headers: await obtenerHeaders(true),
        body: JSON.stringify(datos),
    });
    return manejarRespuesta(res);
}

export async function eliminarUsuarioApi(id) {
    const res = await fetch(`${API_URL}/usuarios/${id}`, {
        method: 'DELETE',
        headers: await obtenerHeaders(true),
    });
    return manejarRespuesta(res);
}