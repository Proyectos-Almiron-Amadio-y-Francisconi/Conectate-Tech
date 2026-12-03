

const API_URL = import.meta.env.VITE_API_URL;

export async function solicitarAPI(
    ruta,
    metodo = "GET",
    datos = null,
    token = null
) {

    const headers = {
        "Content-Type": "application/json"
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const opciones = {
        method: metodo,
        headers: headers
    };

    if (datos !== null) {
        opciones.body = JSON.stringify(datos);
    }

    const respuesta = await fetch(
        `${API_URL}${ruta}`,
        opciones
    );

    const resultado = await respuesta.json().catch(() => ({}));

    if (!respuesta.ok) {

        // Si la sesión ya no es válida
        if (respuesta.status === 401 && token) {

            window.dispatchEvent(
                new CustomEvent("sesion-expirada", {
                    detail: { token }
                })
            );

        }

        const error = new Error(
            resultado.mensaje || "Error en la petición"
        );

        error.status = respuesta.status;

        throw error;
    }

    return resultado;
}
