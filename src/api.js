const API_BASE = 'https://rickandmortyapi.com/api';

/**
 * Получает страницу персонажей с сервера Rick and Morty API.
 * Параметры name, status и species поддерживаются самим API.
 */
export async function fetchCharacters({ page = 1, name = '', status = '', species = '' }, signal) {
  const params = new URLSearchParams({ page: String(page) });
  if (name.trim()) params.set('name', name.trim());
  if (status) params.set('status', status);
  if (species.trim()) params.set('species', species.trim());

  const response = await fetch(`${API_BASE}/character/?${params.toString()}`, { signal });

  // API отвечает кодом 404, если фильтр не нашёл ни одного персонажа.
  if (response.status === 404) {
    return { info: { count: 0, pages: 0, next: null, prev: null }, results: [] };
  }

  if (!response.ok) {
    throw new Error(`Ошибка сервера: ${response.status} ${response.statusText}`);
  }

  return response.json();
}
