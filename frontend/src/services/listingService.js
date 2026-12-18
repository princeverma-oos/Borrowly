import api from './api';

export async function getListings(params = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null && value !== '' && value !== 'All'
    )
  );
  const { data } = await api.get('/listings', { params: cleanParams });
  return data;
}

export async function getMyListings() {
  const { data } = await api.get('/listings/my');
  return data;
}

export async function getListingById(id) {
  const { data } = await api.get(`/listings/${id}`);
  return data;
}

export async function createListing(payload) {
  const { data } = await api.post('/listings', payload);
  return data;
}

export async function updateListing(id, payload) {
  const { data } = await api.put(`/listings/${id}`, payload);
  return data;
}

export async function deleteListing(id) {
  const { data } = await api.delete(`/listings/${id}`);
  return data;
}

