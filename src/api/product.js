import api from './axios'

export const getProducts = async (params = {}) => {
  return await api.get('/products', { params })
}

export const getProductById = async (id) => {
  return await api.get(`/products/${id}`)
}

export const searchProducts = async (keyword) => {
  return await api.get('/products-search', {
    params: {
      q: keyword,
    },
  })
}
