import api from './api';
import {
  ProductResponse,
  RecipeResponse,
  CartResponse,
  PostResponse,
  Product
} from '../types';

export const productService = {
  getAll: (limit = 10, skip = 0) =>
    api.get<ProductResponse>(`/products?limit=${limit}&skip=${skip}`).then(res => res.data),

  search: (query: string) =>
    api.get<ProductResponse>(`/products/search?q=${query}`).then(res => res.data),

  getById: (id: number) =>
    api.get<Product>(`/products/${id}`).then(res => res.data),

  getCategories: () =>
    api.get<string[]>('/products/categories').then(res => res.data),
};

export const recipeService = {
  getAll: (limit = 10, skip = 0) =>
    api.get<RecipeResponse>(`/recipes?limit=${limit}&skip=${skip}`).then(res => res.data),

  getTags: () =>
    api.get<string[]>('/recipes/tags').then(res => res.data),

  getByTag: (tag: string) =>
    api.get<RecipeResponse>(`/recipes/tag/${tag}`).then(res => res.data),

  getByMealType: (mealType: string) =>
    api.get<RecipeResponse>(`/recipes/meal-type/${mealType}`).then(res => res.data),
};

export const cartService = {
  getAll: (limit = 10, skip = 0) =>
    api.get<CartResponse>(`/carts?limit=${limit}&skip=${skip}`).then(res => res.data),

  getById: (id: number) =>
    api.get<CartResponse>(`/carts/${id}`).then(res => res.data),
};

export const postService = {
  getAll: (limit = 10, skip = 0) =>
    api.get<PostResponse>(`/posts?limit=${limit}&skip=${skip}`).then(res => res.data),
};
