// Controller Quiz Demo (tanpa backend, hanya localStorage)
const STORAGE_KEY_QUIZ = "codeai_guru_quiz";

const QuizController = {
  getAll() {
    try {
      const data = localStorage.getItem(STORAGE_KEY_QUIZ);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },
  saveAll(list) {
    localStorage.setItem(STORAGE_KEY_QUIZ, JSON.stringify(list));
  },
  add(quiz) {
    const list = this.getAll();
    list.push(quiz);
    this.saveAll(list);
  },
  update(id, quizBaru) {
    let list = this.getAll();
    list = list.map(m => m.id === id ? {...m, ...quizBaru} : m);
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
// QuizController.add({id: 'quiz-5', judul: 'Baru', ...})
// QuizController.delete('quiz-1')
// QuizController.update('quiz-2', {judul: 'Update'})
// QuizController.getAll()
