// Controller Tugas Demo (tanpa backend, hanya localStorage)
const STORAGE_KEY_TUGAS = "codeai_guru_tugas";

const TugasController = {
  getAll() {
    try {
      const data = localStorage.getItem(STORAGE_KEY_TUGAS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },
  saveAll(list) {
    localStorage.setItem(STORAGE_KEY_TUGAS, JSON.stringify(list));
  },
  add(tugas) {
    const list = this.getAll();
    list.push(tugas);
    this.saveAll(list);
  },
  update(id, tugasBaru) {
    let list = this.getAll();
    list = list.map(m => m.id === id ? {...m, ...tugasBaru} : m);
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
// TugasController.add({id: 'tugas-5', judul: 'Baru', ...})
// TugasController.delete('tugas-1')
// TugasController.update('tugas-2', {judul: 'Update'})
// TugasController.getAll()
