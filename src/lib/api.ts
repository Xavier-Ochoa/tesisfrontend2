import axios from 'axios'

const BASE_URL = `${import.meta.env.VITE_API_URL ?? 'https://tesisv1-two.vercel.app'}/api`

export const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// ===== AUTH =====
export const authApi = {
  registro: (data: {
    nombre: string
    apellido: string
    cedula: string
    correoInstitucional: string
    contraseña: string
    rol?: string
    carrera?: string
    semestre?: number
  }) => api.post('/auth/registro', data),

  login: (data: { correoInstitucional: string; contraseña: string }) =>
    api.post('/auth/login', data),

  logout: () => api.post('/auth/logout'),

  perfil: () => api.get('/auth/perfil'),

  actualizarPerfil: (data: FormData | {
    apellido?: string
    carrera?: string
    semestre?: number
    telefono?: string
    github?: string
    descripcion?: string
  }) =>
    api.put('/auth/perfil', data, {
      headers: data instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : {},
    }),

  actualizarPassword: (data: { passwordActual: string; nuevoPassword: string }) =>
    api.put('/auth/password', {
      passwordactual: data.passwordActual,
      passwordnuevo: data.nuevoPassword,
    }),

  recuperarPassword: (data: { correoInstitucional: string }) =>
    api.post('/auth/recuperarpassword', data),

  comprobarToken: (token: string) =>
    api.get(`/auth/recuperarpassword/${token}`),

  nuevoPassword: (token: string, data: { contraseña: string }) =>
    api.post(`/auth/nuevopassword/${token}`, data),

  confirmarEmail: (token: string) =>
    api.get(`/auth/confirm/${token}`),

  frases: () => api.get('/auth/frases'),

  randomImage: (query?: string) =>
    api.get('/auth/random-image', { params: query ? { query } : undefined }),

  cambiarRol: (id: string, data: { rol: string }) =>
    api.patch(`/auth/usuarios/${id}/rol`, data),
}

// ===== PROYECTOS PÚBLICOS =====
export const proyectosApi = {
  listar: (params?: { page?: number; limit?: number; sort?: string }) =>
    api.get('/proyectos', { params }),

  destacados: () => api.get('/proyectos/destacados'),

  buscar: (params: { q: string }) =>
    api.get('/proyectos/buscar', { params }),

  porCategoria: (categoria: string) =>
    api.get(`/proyectos/categoria/${categoria}`),

  porCarrera: (carrera: string) =>
    api.get(`/proyectos/carrera/${encodeURIComponent(carrera)}`),

  porEstudiante: (userId: string) =>
    api.get(`/proyectos/estudiante/${userId}`),

  obtener: (id: string) => api.get(`/proyectos/${id}`),

  // Requiere auth
  misProyectos: () => api.get('/proyectos/usuario/mis-proyectos'),

  crear: (data: FormData | {
    titulo: string
    descripcion: string
    categoria: string
    fechaInicio?: string
    fechaFin?: string
    carrera?: string
    tecnologias?: string
  }) =>
    api.post('/proyectos', data, {
      headers: data instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : {},
    }),

  actualizar: (id: string, data: FormData | {
    titulo?: string
    descripcion?: string
    tecnologias?: string
  }) =>
    api.put(`/proyectos/${id}`, data, {
      headers: data instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : {},
    }),

  publicar: (id: string) => api.put(`/proyectos/${id}/publicar`),

  despublicar: (id: string) => api.put(`/proyectos/${id}/despublicar`),

  eliminar: (id: string) => api.delete(`/proyectos/${id}`),

  // Likes
  agregarLike: (id: string) => api.post(`/proyectos/${id}/like`),
  quitarLike: (id: string) => api.delete(`/proyectos/${id}/like`),

  // Comentarios
  agregarComentario: (id: string, data: { texto: string }) =>
    api.post(`/proyectos/${id}/comentarios`, data),
  eliminarComentario: (id: string, comentarioId: string) =>
    api.delete(`/proyectos/${id}/comentarios/${comentarioId}`),

  // Colaboradores
  listarColaboradores: (id: string) =>
    api.get(`/proyectos/${id}/colaboradores`),
  agregarColaborador: (id: string, data: { colaboradorId: string }) =>
    api.post(`/proyectos/${id}/colaboradores`, data),
  eliminarColaborador: (id: string, colaboradorId: string) =>
    api.delete(`/proyectos/${id}/colaboradores/${colaboradorId}`),
}

// ===== ADMIN PROYECTOS =====
export const adminProyectosApi = {
  listar: (params?: { page?: number; limit?: number; estado?: string }) =>
    api.get('/admin/proyectos', { params }),

  buscar: (params: { q: string }) =>
    api.get('/admin/proyectos/buscar', { params }),

  destacados: () => api.get('/admin/proyectos/destacados'),

  porCategoria: (categoria: string) =>
    api.get(`/admin/proyectos/categoria/${categoria}`),

  obtener: (id: string) => api.get(`/admin/proyectos/${id}`),

  actualizar: (id: string, data: { titulo?: string; descripcion?: string }) =>
    api.put(`/admin/proyectos/${id}`, data),

  eliminar: (id: string) => api.delete(`/admin/proyectos/${id}`),

  aprobar: (id: string) => api.put(`/admin/proyectos/${id}/aprobar`),

  rechazar: (id: string, data: { motivo: string }) =>
    api.put(`/admin/proyectos/${id}/rechazar`, data),
}

// ===== ADMIN USUARIOS =====
export const adminUsuariosApi = {
  listar: (params?: any) => api.get('/admin/estudiantes', { params }),

  estadisticas: () => api.get('/admin/estudiantes/estadisticas'),

  obtener: (id: string) => api.get(`/admin/estudiantes/${id}`),

  eliminar: (id: string) => api.delete(`/admin/estudiantes/${id}`),
}

// ===== DASHBOARD =====
export const dashboardApi = {
  usuario: () => api.get('/dashboard/usuario'),
  admin: () => api.get('/dashboard/admin'),
}

// ===== DONACIONES =====
export const donacionesApi = {
  donar: (data: {
    stripePaymentIntentId: string
    monto: number
    donanteNombre?: string
    mensaje?: string
  }) => api.post('/donaciones', data),
}

// ===== IA =====
export const iaApi = {
  generarTitulo: (data: { descripcion: string }) =>
    api.post('/ia/generar-titulo', data),
}
