// Controller Materi Demo (tanpa backend, hanya localStorage)
const STORAGE_KEY_MATERI = "codeai_guru_materi";

const MateriController = {
  getAll() {
    try {
      const data = localStorage.getItem(STORAGE_KEY_MATERI);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },
  saveAll(list) {
    localStorage.setItem(STORAGE_KEY_MATERI, JSON.stringify(list));
  },
  add(materi) {
    const list = this.getAll();
    list.push(materi);
    this.saveAll(list);
  },
  update(id, materiBaru) {
    let list = this.getAll();
    list = list.map(m => m.id === id ? {...m, ...materiBaru} : m);
    this.saveAll(list);
  },
  delete(id) {
    let list = this.getAll();
    list = list.filter(m => m.id !== id);
    this.saveAll(list);
  },
  getById(id) {
    return this.getAll().find(m => m.id === id) || null;
  }
};

// Contoh penggunaan:
// MateriController.add({id: 'materi-5', judul: 'Baru', ...})
// MateriController.delete('materi-1')
// MateriController.update('materi-2', {judul: 'Update'})
// MateriController.getAll()
