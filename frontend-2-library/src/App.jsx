import React, { useState, useEffect } from 'react';
import { 
  Book, 
  User, 
  Plus, 
  Edit3, 
  Trash2, 
  Filter, 
  Globe, 
  Barcode, 
  Calendar, 
  Check, 
  AlertTriangle,
  Library
} from 'lucide-react';

const API_BASE = '/api-2'; // Handled by Vite proxy

export default function App() {
  // App Tab State
  const [activeTab, setActiveTab] = useState('books'); // 'books' | 'authors'
  
  // Data States
  const [authors, setAuthors] = useState([]);
  const [books, setBooks] = useState([]);
  
  // Notification State
  const [alert, setAlert] = useState(null); // { type: 'success' | 'danger', message: '' }
  
  // Loading states
  const [loading, setLoading] = useState(false);
  
  // Filter States
  const [filterYear, setFilterYear] = useState('');
  
  // Modal States
  const [showAuthorModal, setShowAuthorModal] = useState(false);
  const [editingAuthor, setEditingAuthor] = useState(null); // null for create, author object for edit
  const [authorForm, setAuthorForm] = useState({ name: '', nationality: '' });
  
  const [showBookModal, setShowBookModal] = useState(false);
  const [editingBook, setEditingBook] = useState(null); // null for create, book object for edit
  const [bookForm, setBookForm] = useState({ title: '', isbn: '', publishedYear: new Date().getFullYear(), authorId: '' });

  // Auto-clear alerts
  useEffect(() => {
    if (alert) {
      const timer = setTimeout(() => setAlert(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [alert]);

  // Load data on boot
  useEffect(() => {
    fetchAuthors();
    fetchBooks();
  }, []);

  const triggerAlert = (type, message) => {
    setAlert({ type, message });
  };

  // Helper for requests
  const apiRequest = async (endpoint, options = {}) => {
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };
    
    try {
      const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
      
      if (res.status === 204) {
        return null;
      }
      
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || data.error || 'Algo salió mal.');
      }
      return data;
    } catch (err) {
      console.error(err);
      triggerAlert('danger', err.message || 'Error de conexión.');
      throw err;
    }
  };

  // Author Operations
  const fetchAuthors = async () => {
    try {
      const data = await apiRequest('/authors');
      setAuthors(data);
    } catch (err) {}
  };

  const handleSaveAuthor = async (e) => {
    e.preventDefault();
    try {
      if (editingAuthor) {
        // Update
        const updated = await apiRequest(`/authors/${editingAuthor.id}`, {
          method: 'PUT',
          body: JSON.stringify(authorForm)
        });
        setAuthors(authors.map(a => a.id === editingAuthor.id ? updated : a));
        triggerAlert('success', 'Autor actualizado con éxito.');
      } else {
        // Create
        const created = await apiRequest('/authors', {
          method: 'POST',
          body: JSON.stringify(authorForm)
        });
        setAuthors([...authors, created]);
        triggerAlert('success', 'Autor creado con éxito.');
      }
      setShowAuthorModal(false);
      setEditingAuthor(null);
      setAuthorForm({ name: '', nationality: '' });
      // Refresh books because they might display updated author info
      fetchBooks();
    } catch (err) {}
  };

  const handleDeleteAuthor = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar este autor? Esta acción eliminará en cascada todos sus libros asociados.')) return;
    try {
      await apiRequest(`/authors/${id}`, { method: 'DELETE' });
      setAuthors(authors.filter(a => a.id !== id));
      // Refresh books in UI
      fetchBooks();
      triggerAlert('success', 'Autor y sus libros eliminados.');
    } catch (err) {}
  };

  const openEditAuthor = (author) => {
    setEditingAuthor(author);
    setAuthorForm({ name: author.name, nationality: author.nationality });
    setShowAuthorModal(true);
  };

  // Book Operations
  const fetchBooks = async () => {
    try {
      const data = await apiRequest('/books');
      setBooks(data);
    } catch (err) {}
  };

  const handleFilterYear = async (e) => {
    e.preventDefault();
    if (!filterYear) {
      fetchBooks();
      return;
    }
    try {
      const data = await apiRequest(`/books/year?value=${filterYear}`);
      setBooks(data);
      triggerAlert('success', `Filtrado completado: libros del año ${filterYear}.`);
    } catch (err) {}
  };

  const handleSaveBook = async (e) => {
    e.preventDefault();
    if (!bookForm.authorId) {
      triggerAlert('danger', 'Por favor, selecciona un autor.');
      return;
    }
    try {
      if (editingBook) {
        // Update
        const updated = await apiRequest(`/books/${editingBook.id}`, {
          method: 'PUT',
          body: JSON.stringify({
            title: bookForm.title,
            isbn: bookForm.isbn,
            publishedYear: parseInt(bookForm.publishedYear) || 0,
            authorId: parseInt(bookForm.authorId)
          })
        });
        setBooks(books.map(b => b.id === editingBook.id ? updated : b));
        triggerAlert('success', 'Libro actualizado con éxito.');
      } else {
        // Create
        const created = await apiRequest('/books', {
          method: 'POST',
          body: JSON.stringify({
            title: bookForm.title,
            isbn: bookForm.isbn,
            publishedYear: parseInt(bookForm.publishedYear) || 0,
            authorId: parseInt(bookForm.authorId)
          })
        });
        setBooks([...books, created]);
        triggerAlert('success', 'Libro creado con éxito.');
      }
      setShowBookModal(false);
      setEditingBook(null);
      setBookForm({ title: '', isbn: '', publishedYear: new Date().getFullYear(), authorId: '' });
    } catch (err) {}
  };

  const handleDeleteBook = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar este libro?')) return;
    try {
      await apiRequest(`/books/${id}`, { method: 'DELETE' });
      setBooks(books.filter(b => b.id !== id));
      triggerAlert('success', 'Libro eliminado con éxito.');
    } catch (err) {}
  };

  const openEditBook = (book) => {
    setEditingBook(book);
    setBookForm({ 
      title: book.title, 
      isbn: book.isbn, 
      publishedYear: book.publishedYear, 
      authorId: book.authorId || ''
    });
    setShowBookModal(true);
  };

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="logo">
          <Library size={28} />
          <span>Library Hub</span>
        </div>

        <div className="nav-menu">
          <button 
            className={`nav-item ${activeTab === 'books' ? 'active' : ''}`}
            onClick={() => setActiveTab('books')}
          >
            <Book size={20} />
            <span>Libros</span>
          </button>

          <button 
            className={`nav-item ${activeTab === 'authors' ? 'active' : ''}`}
            onClick={() => setActiveTab('authors')}
          >
            <User size={20} />
            <span>Autores</span>
          </button>
        </div>

        <div className="sidebar-footer">
          <div style={{ padding: '0.5rem', background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-glass)', textAlign: 'center' }}>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>API-2 Library (Open API)</p>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary-hover)' }}>Acceso Libre</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {alert && (
          <div className={`alert alert-${alert.type}`} style={{ position: 'fixed', top: '20px', right: '20px', zIndex: 1050, boxShadow: 'var(--shadow-lg)', width: '350px' }}>
            {alert.type === 'success' ? <Check size={18} /> : <AlertTriangle size={18} />}
            <span>{alert.message}</span>
          </div>
        )}

        {/* Tab 1: Books */}
        {activeTab === 'books' && (
          <>
            <div className="page-header">
              <div>
                <h1 className="page-title">Catálogo de Libros</h1>
                <p style={{ color: 'var(--text-muted)' }}>Administración y filtros del inventario de libros</p>
              </div>
              <button 
                className="btn btn-primary"
                onClick={() => {
                  setEditingBook(null);
                  setBookForm({ title: '', isbn: '', publishedYear: new Date().getFullYear(), authorId: authors[0]?.id || '' });
                  setShowBookModal(true);
                }}
              >
                <Plus size={18} />
                <span>Nuevo Libro</span>
              </button>
            </div>

            {/* Filter Section */}
            <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap', padding: '1rem 1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)' }}>
                <Filter size={18} />
                <span style={{ fontWeight: 600 }}>Filtrar por año de publicación:</span>
              </div>
              <form onSubmit={handleFilterYear} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1 }}>
                <input 
                  type="number" 
                  className="input-field" 
                  placeholder="Ej. 1967"
                  style={{ maxWidth: '200px', padding: '0.5rem 0.75rem' }}
                  value={filterYear}
                  onChange={(e) => setFilterYear(e.target.value)}
                />
                <button type="submit" className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>
                  Filtrar
                </button>
                {filterYear && (
                  <button 
                    type="button" 
                    className="btn btn-secondary" 
                    style={{ padding: '0.5rem 1rem', opacity: 0.7 }}
                    onClick={() => {
                      setFilterYear('');
                      fetchBooks();
                    }}
                  >
                    Restablecer
                  </button>
                )}
              </form>
            </div>

            {/* Books Grid */}
            <div className="dashboard-grid">
              {books.length === 0 ? (
                <div className="glass-card" style={{ gridColumn: '1/-1', textAlign: 'center', padding: '3rem' }}>
                  <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>No se encontraron libros en el catálogo.</p>
                </div>
              ) : (
                books.map(book => (
                  <div key={book.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '220px' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                        <span className="badge badge-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                          <Calendar size={12} />
                          {book.publishedYear}
                        </span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>ID: {book.id}</span>
                      </div>
                      
                      <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.5rem' }}>{book.title}</h3>
                      
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', marginTop: '0.75rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                          <User size={14} className="text-primary" />
                          <span>Autor: <strong style={{ color: 'var(--text-main)' }}>{book.authorName}</strong></span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                          <Barcode size={14} />
                          <span>ISBN: <code style={{ fontSize: '0.8rem', padding: '1px 4px', background: 'rgba(255,255,255,0.05)', color: 'var(--primary-hover)' }}>{book.isbn}</code></span>
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.5rem', borderTop: '1px solid var(--border-glass)', paddingTop: '1rem' }}>
                      <button className="btn btn-secondary" style={{ flex: 1, padding: '0.5rem', gap: '0.35rem', fontSize: '0.9rem' }} onClick={() => openEditBook(book)}>
                        <Edit3 size={16} />
                        <span>Editar</span>
                      </button>
                      <button className="btn btn-danger" style={{ padding: '0.5rem 0.75rem' }} onClick={() => handleDeleteBook(book.id)}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {/* Tab 2: Authors */}
        {activeTab === 'authors' && (
          <>
            <div className="page-header">
              <div>
                <h1 className="page-title">Autores</h1>
                <p style={{ color: 'var(--text-muted)' }}>Administración de escritores y nacionalidades</p>
              </div>
              <button 
                className="btn btn-primary"
                onClick={() => {
                  setEditingAuthor(null);
                  setAuthorForm({ name: '', nationality: '' });
                  setShowAuthorModal(true);
                }}
              >
                <Plus size={18} />
                <span>Nuevo Autor</span>
              </button>
            </div>

            {/* Authors Grid */}
            <div className="dashboard-grid">
              {authors.length === 0 ? (
                <div className="glass-card" style={{ gridColumn: '1/-1', textAlign: 'center', padding: '3rem' }}>
                  <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>No se encontraron autores en el sistema.</p>
                </div>
              ) : (
                authors.map(author => {
                  // Compute books count for this author
                  const authorBooksCount = books.filter(b => b.authorId === author.id).length;
                  return (
                    <div key={author.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '180px' }}>
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                          <span className="badge badge-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                            <Globe size={12} />
                            {author.nationality}
                          </span>
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>ID: {author.id}</span>
                        </div>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.5rem' }}>{author.name}</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                          Libros registrados: <strong style={{ color: 'var(--primary)' }}>{authorBooksCount}</strong>
                        </p>
                      </div>

                      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.5rem', borderTop: '1px solid var(--border-glass)', paddingTop: '1rem' }}>
                        <button className="btn btn-secondary" style={{ flex: 1, padding: '0.5rem', gap: '0.35rem', fontSize: '0.9rem' }} onClick={() => openEditAuthor(author)}>
                          <Edit3 size={16} />
                          <span>Editar</span>
                        </button>
                        <button className="btn btn-danger" style={{ padding: '0.5rem 0.75rem' }} onClick={() => handleDeleteAuthor(author.id)}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}
      </main>

      {/* Author Modal */}
      {showAuthorModal && (
        <div className="modal-overlay">
          <div className="glass-card modal-content">
            <h2 style={{ marginBottom: '1.5rem' }}>{editingAuthor ? 'Editar Autor' : 'Crear Nuevo Autor'}</h2>
            <form onSubmit={handleSaveAuthor}>
              <div className="form-group">
                <label className="form-label">Nombre del Autor</label>
                <input 
                  type="text" 
                  className="input-field" 
                  value={authorForm.name}
                  onChange={(e) => setAuthorForm({ ...authorForm, name: e.target.value })}
                  required 
                />
              </div>

              <div className="form-group">
                <label className="form-label">Nacionalidad</label>
                <input 
                  type="text" 
                  className="input-field" 
                  value={authorForm.nationality}
                  onChange={(e) => setAuthorForm({ ...authorForm, nationality: e.target.value })}
                  required 
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAuthorModal(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary">Guardar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Book Modal */}
      {showBookModal && (
        <div className="modal-overlay">
          <div className="glass-card modal-content">
            <h2 style={{ marginBottom: '1.5rem' }}>{editingBook ? 'Editar Libro' : 'Crear Nuevo Libro'}</h2>
            <form onSubmit={handleSaveBook}>
              <div className="form-group">
                <label className="form-label">Título</label>
                <input 
                  type="text" 
                  className="input-field" 
                  value={bookForm.title}
                  onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })}
                  required 
                />
              </div>

              <div className="form-group">
                <label className="form-label">ISBN</label>
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="Ej. 978-0307474728"
                  value={bookForm.isbn}
                  onChange={(e) => setBookForm({ ...bookForm, isbn: e.target.value })}
                  required 
                />
              </div>

              <div className="form-group">
                <label className="form-label">Año de Publicación</label>
                <input 
                  type="number" 
                  className="input-field" 
                  value={bookForm.publishedYear}
                  onChange={(e) => setBookForm({ ...bookForm, publishedYear: parseInt(e.target.value) || new Date().getFullYear() })}
                  required 
                />
              </div>

              <div className="form-group">
                <label className="form-label">Autor Relacionado (ManyToOne)</label>
                <select 
                  className="input-field" 
                  value={bookForm.authorId}
                  onChange={(e) => setBookForm({ ...bookForm, authorId: e.target.value })}
                  required
                >
                  <option value="">-- Seleccionar Autor --</option>
                  {authors.map(a => (
                    <option key={a.id} value={a.id}>{a.name} ({a.nationality})</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowBookModal(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary">Guardar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
