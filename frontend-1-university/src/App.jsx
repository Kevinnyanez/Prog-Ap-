import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Users, 
  LogOut, 
  Plus, 
  Edit3, 
  Trash2, 
  Filter, 
  UserPlus, 
  GraduationCap, 
  Mail, 
  Key, 
  User, 
  Shield, 
  Check, 
  AlertTriangle,
  BookMarked
} from 'lucide-react';

const API_BASE = '/api-1'; // Handled by Vite proxy

export default function App() {
  // Auth state
  const [token, setToken] = useState(localStorage.getItem('uni_token') || '');
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('uni_user') || 'null'));
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  
  // Auth Form State
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [roleInput, setRoleInput] = useState('ROLE_USER');
  
  // App Tab State
  const [activeTab, setActiveTab] = useState('courses'); // 'courses' | 'students'
  
  // Data States
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  
  // Notification State
  const [alert, setAlert] = useState(null); // { type: 'success' | 'danger', message: '' }
  
  // Loading states
  const [loading, setLoading] = useState(false);
  
  // Filter States
  const [minCredits, setMinCredits] = useState('');
  const [filterCourseId, setFilterCourseId] = useState('');
  
  // Modal States
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null); // null for create, course object for edit
  const [courseForm, setCourseForm] = useState({ name: '', description: '', credits: 4 });
  
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null); // null for create, student object for edit
  const [studentForm, setStudentForm] = useState({ firstName: '', lastName: '', email: '' });
  
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [enrollTargetStudent, setEnrollTargetStudent] = useState(null);
  const [enrollCourseId, setEnrollCourseId] = useState('');

  // Auto-clear alerts
  useEffect(() => {
    if (alert) {
      const timer = setTimeout(() => setAlert(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [alert]);

  // Load data when token changes
  useEffect(() => {
    if (token) {
      fetchCourses();
      fetchStudents();
    }
  }, [token]);

  const triggerAlert = (type, message) => {
    setAlert({ type, message });
  };

  // Helper for authenticated requests
  const apiRequest = async (endpoint, options = {}) => {
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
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

  // Auth Operations
  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (authMode === 'login') {
        const data = await apiRequest('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ username: usernameInput, password: passwordInput })
        });
        setToken(data.token);
        setUser({ username: data.username, role: data.role });
        localStorage.setItem('uni_token', data.token);
        localStorage.setItem('uni_user', JSON.stringify({ username: data.username, role: data.role }));
        triggerAlert('success', `¡Bienvenido de nuevo, ${data.username}!`);
      } else {
        const data = await apiRequest('/auth/register', {
          method: 'POST',
          body: JSON.stringify({ username: usernameInput, password: passwordInput, role: roleInput })
        });
        triggerAlert('success', 'Registro exitoso. Inicia sesión con tus credenciales.');
        setAuthMode('login');
      }
      setUsernameInput('');
      setPasswordInput('');
    } catch (err) {
      // Handled in apiRequest
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setToken('');
    setUser(null);
    localStorage.removeItem('uni_token');
    localStorage.removeItem('uni_user');
    setCourses([]);
    setStudents([]);
    triggerAlert('success', 'Sesión cerrada exitosamente.');
  };

  // Course Operations
  const fetchCourses = async () => {
    try {
      const data = await apiRequest('/courses');
      setCourses(data);
    } catch (err) {}
  };

  const handleFilterCredits = async (e) => {
    e.preventDefault();
    if (!minCredits) {
      fetchCourses();
      return;
    }
    try {
      const data = await apiRequest(`/courses/credits?min=${minCredits}`);
      setCourses(data);
      triggerAlert('success', `Filtrado completado: cursos con >= ${minCredits} créditos.`);
    } catch (err) {}
  };

  const handleSaveCourse = async (e) => {
    e.preventDefault();
    try {
      if (editingCourse) {
        // Update
        const updated = await apiRequest(`/courses/${editingCourse.id}`, {
          method: 'PUT',
          body: JSON.stringify(courseForm)
        });
        setCourses(courses.map(c => c.id === editingCourse.id ? updated : c));
        triggerAlert('success', 'Curso actualizado con éxito.');
      } else {
        // Create
        const created = await apiRequest('/courses', {
          method: 'POST',
          body: JSON.stringify(courseForm)
        });
        setCourses([...courses, created]);
        triggerAlert('success', 'Curso creado con éxito.');
      }
      setShowCourseModal(false);
      setEditingCourse(null);
      setCourseForm({ name: '', description: '', credits: 4 });
    } catch (err) {}
  };

  const handleDeleteCourse = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar este curso? Esta acción desvinculará a los estudiantes matriculados.')) return;
    try {
      await apiRequest(`/courses/${id}`, { method: 'DELETE' });
      setCourses(courses.filter(c => c.id !== id));
      // Refresh students as enrollment relations changed
      fetchStudents();
      triggerAlert('success', 'Curso eliminado.');
    } catch (err) {}
  };

  const openEditCourse = (course) => {
    setEditingCourse(course);
    setCourseForm({ name: course.name, description: course.description, credits: course.credits });
    setShowCourseModal(true);
  };

  // Student Operations
  const fetchStudents = async () => {
    try {
      const data = await apiRequest('/students');
      setStudents(data);
    } catch (err) {}
  };

  const handleFilterStudentsByCourse = async (courseId) => {
    setFilterCourseId(courseId);
    if (!courseId) {
      fetchStudents();
      return;
    }
    try {
      const data = await apiRequest(`/students/course/${courseId}`);
      setStudents(data);
      triggerAlert('success', 'Listado de estudiantes filtrado por curso.');
    } catch (err) {}
  };

  const handleSaveStudent = async (e) => {
    e.preventDefault();
    try {
      if (editingStudent) {
        // Update
        const updated = await apiRequest(`/students/${editingStudent.id}`, {
          method: 'PUT',
          body: JSON.stringify(studentForm)
        });
        setStudents(students.map(s => s.id === editingStudent.id ? updated : s));
        triggerAlert('success', 'Estudiante actualizado con éxito.');
      } else {
        // Create
        const created = await apiRequest('/students', {
          method: 'POST',
          body: JSON.stringify(studentForm)
        });
        setStudents([...students, created]);
        triggerAlert('success', 'Estudiante creado con éxito.');
      }
      setShowStudentModal(false);
      setEditingStudent(null);
      setStudentForm({ firstName: '', lastName: '', email: '' });
    } catch (err) {}
  };

  const handleDeleteStudent = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar este estudiante? Se eliminarán todas sus matrículas.')) return;
    try {
      await apiRequest(`/students/${id}`, { method: 'DELETE' });
      setStudents(students.filter(s => s.id !== id));
      triggerAlert('success', 'Estudiante eliminado con éxito.');
    } catch (err) {}
  };

  const openEditStudent = (student) => {
    setEditingStudent(student);
    setStudentForm({ firstName: student.firstName, lastName: student.lastName, email: student.email });
    setShowStudentModal(true);
  };

  // Enrollment operations
  const handleEnrollStudent = async (e) => {
    e.preventDefault();
    if (!enrollCourseId) return;
    try {
      const updatedStudent = await apiRequest(`/students/${enrollTargetStudent.id}/enroll/${enrollCourseId}`, {
        method: 'POST'
      });
      setStudents(students.map(s => s.id === enrollTargetStudent.id ? updatedStudent : s));
      triggerAlert('success', 'Matrícula realizada con éxito.');
      setShowEnrollModal(false);
      setEnrollTargetStudent(null);
      setEnrollCourseId('');
    } catch (err) {}
  };

  const handleUnenrollStudent = async (studentId, courseId) => {
    if (!window.confirm('¿Estás seguro de desmatricular a este estudiante de este curso?')) return;
    try {
      const updatedStudent = await apiRequest(`/students/${studentId}/unenroll/${courseId}`, {
        method: 'DELETE'
      });
      setStudents(students.map(s => s.id === studentId ? updatedStudent : s));
      triggerAlert('success', 'Desmatriculación completada.');
    } catch (err) {}
  };

  // Render Auth UI
  if (!token) {
    return (
      <div className="auth-wrapper">
        <div className="glass-card auth-card">
          <div className="auth-header">
            <GraduationCap size={48} className="text-primary" style={{ margin: '0 auto 1rem', color: 'var(--primary)' }} />
            <h1>API-1 University</h1>
            <p className="form-label">Gestión de Estudiantes y Cursos (JWT)</p>
          </div>
          
          {alert && (
            <div className={`alert alert-${alert.type}`}>
              {alert.type === 'success' ? <Check size={18} /> : <AlertTriangle size={18} />}
              <span>{alert.message}</span>
            </div>
          )}

          <form onSubmit={handleAuth}>
            <div className="form-group">
              <label className="form-label">Nombre de Usuario</label>
              <div style={{ position: 'relative' }}>
                <User size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
                <input 
                  type="text" 
                  className="input-field" 
                  style={{ paddingLeft: '2.5rem', width: '100%' }}
                  placeholder="admin / user"
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Contraseña</label>
              <div style={{ position: 'relative' }}>
                <Key size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
                <input 
                  type="password" 
                  className="input-field" 
                  style={{ paddingLeft: '2.5rem', width: '100%' }}
                  placeholder="••••••••"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  required
                />
              </div>
            </div>

            {authMode === 'register' && (
              <div className="form-group">
                <label className="form-label">Rol del Usuario</label>
                <div style={{ position: 'relative' }}>
                  <Shield size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
                  <select 
                    className="input-field" 
                    style={{ paddingLeft: '2.5rem', width: '100%', WebkitAppearance: 'none' }}
                    value={roleInput}
                    onChange={(e) => setRoleInput(e.target.value)}
                  >
                    <option value="ROLE_USER">Regular User (ROLE_USER)</option>
                    <option value="ROLE_ADMIN">Administrator (ROLE_ADMIN)</option>
                  </select>
                </div>
              </div>
            )}

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={loading}>
              {loading ? 'Procesando...' : authMode === 'login' ? 'Iniciar Sesión' : 'Registrarse'}
            </button>
          </form>

          <div className="auth-footer">
            {authMode === 'login' ? (
              <p>¿No tienes una cuenta? <span className="auth-link" onClick={() => setAuthMode('register')}>Regístrate</span></p>
            ) : (
              <p>¿Ya tienes una cuenta? <span className="auth-link" onClick={() => setAuthMode('login')}>Inicia Sesión</span></p>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Render main app layout
  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="logo">
          <GraduationCap size={28} />
          <span>University Portal</span>
        </div>

        <div className="nav-menu">
          <button 
            className={`nav-item ${activeTab === 'courses' ? 'active' : ''}`}
            onClick={() => setActiveTab('courses')}
          >
            <BookOpen size={20} />
            <span>Cursos</span>
          </button>

          <button 
            className={`nav-item ${activeTab === 'students' ? 'active' : ''}`}
            onClick={() => setActiveTab('students')}
          >
            <Users size={20} />
            <span>Estudiantes</span>
          </button>
        </div>

        <div className="sidebar-footer">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--primary-glow)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <User size={20} className="text-primary" />
            </div>
            <div>
              <p style={{ fontWeight: 600, fontSize: '0.95rem' }}>{user?.username}</p>
              <span className="badge badge-primary">{user?.role}</span>
            </div>
          </div>
          <button className="btn btn-secondary" style={{ width: '100%', gap: '0.75rem' }} onClick={handleLogout}>
            <LogOut size={18} />
            <span>Cerrar Sesión</span>
          </button>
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

        {/* Tab 1: Courses */}
        {activeTab === 'courses' && (
          <>
            <div className="page-header">
              <div>
                <h1 className="page-title">Cursos Académicos</h1>
                <p style={{ color: 'var(--text-muted)' }}>Crea, edita y filtra la oferta curricular universitaria</p>
              </div>
              {user?.role === 'ROLE_ADMIN' && (
                <button 
                  className="btn btn-primary"
                  onClick={() => {
                    setEditingCourse(null);
                    setCourseForm({ name: '', description: '', credits: 4 });
                    setShowCourseModal(true);
                  }}
                >
                  <Plus size={18} />
                  <span>Nuevo Curso</span>
                </button>
              )}
            </div>

            {/* Filter Section */}
            <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap', padding: '1rem 1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)' }}>
                <Filter size={18} />
                <span style={{ fontWeight: 600 }}>Filtrar cursos:</span>
              </div>
              <form onSubmit={handleFilterCredits} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1 }}>
                <input 
                  type="number" 
                  className="input-field" 
                  placeholder="Créditos mínimos (ej. 5)"
                  style={{ maxWidth: '200px', padding: '0.5rem 0.75rem' }}
                  value={minCredits}
                  onChange={(e) => setMinCredits(e.target.value)}
                />
                <button type="submit" className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>
                  Filtrar
                </button>
                {minCredits && (
                  <button 
                    type="button" 
                    className="btn btn-secondary" 
                    style={{ padding: '0.5rem 1rem', opacity: 0.7 }}
                    onClick={() => {
                      setMinCredits('');
                      fetchCourses();
                    }}
                  >
                    Restablecer
                  </button>
                )}
              </form>
            </div>

            {/* Course Grid */}
            <div className="dashboard-grid">
              {courses.length === 0 ? (
                <div className="glass-card" style={{ gridColumn: '1/-1', textAlign: 'center', padding: '3rem' }}>
                  <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>No se encontraron cursos académicos.</p>
                </div>
              ) : (
                courses.map(course => (
                  <div key={course.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '200px' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                        <span className="badge badge-secondary">{course.credits} Créditos</span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>ID: {course.id}</span>
                      </div>
                      <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.5rem' }}>{course.name}</h3>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>{course.description || 'Sin descripción disponible.'}</p>
                    </div>

                    {user?.role === 'ROLE_ADMIN' && (
                      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.5rem', borderTop: '1px solid var(--border-glass)', paddingTop: '1rem' }}>
                        <button className="btn btn-secondary" style={{ flex: 1, padding: '0.5rem', gap: '0.35rem', fontSize: '0.9rem' }} onClick={() => openEditCourse(course)}>
                          <Edit3 size={16} />
                          <span>Editar</span>
                        </button>
                        <button className="btn btn-danger" style={{ padding: '0.5rem 0.75rem' }} onClick={() => handleDeleteCourse(course.id)}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {/* Tab 2: Students */}
        {activeTab === 'students' && (
          <>
            <div className="page-header">
              <div>
                <h1 className="page-title">Estudiantes</h1>
                <p style={{ color: 'var(--text-muted)' }}>Administra registros de estudiantes y administra matrículas ManyToMany</p>
              </div>
              {user?.role === 'ROLE_ADMIN' && (
                <button 
                  className="btn btn-primary"
                  onClick={() => {
                    setEditingStudent(null);
                    setStudentForm({ firstName: '', lastName: '', email: '' });
                    setShowStudentModal(true);
                  }}
                >
                  <UserPlus size={18} />
                  <span>Registrar Estudiante</span>
                </button>
              )}
            </div>

            {/* Filter Section */}
            <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap', padding: '1rem 1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)' }}>
                <Filter size={18} />
                <span style={{ fontWeight: 600 }}>Filtrar por curso:</span>
              </div>
              <div style={{ flex: 1, display: 'flex', gap: '0.75rem' }}>
                <select 
                  className="input-field" 
                  style={{ maxWidth: '300px', padding: '0.5rem 0.75rem' }}
                  value={filterCourseId}
                  onChange={(e) => handleFilterStudentsByCourse(e.target.value)}
                >
                  <option value="">Todos los estudiantes</option>
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Students Table */}
            <div className="table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Estudiante</th>
                    <th>Email</th>
                    <th>Cursos Matriculados</th>
                    <th style={{ textAlign: 'right' }}>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {students.length === 0 ? (
                    <tr>
                      <td colSpan="5" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                        No se encontraron estudiantes.
                      </td>
                    </tr>
                  ) : (
                    students.map(student => (
                      <tr key={student.id}>
                        <td>{student.id}</td>
                        <td style={{ fontWeight: 600 }}>{student.firstName} {student.lastName}</td>
                        <td>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Mail size={14} className="text-muted" />
                            {student.email}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                            {student.courses && student.courses.length > 0 ? (
                              student.courses.map(c => (
                                <span key={c.id} className="badge badge-secondary" style={{ gap: '0.25rem' }}>
                                  {c.name}
                                  {user?.role === 'ROLE_ADMIN' && (
                                    <span 
                                      style={{ cursor: 'pointer', fontWeight: 'bold', marginLeft: '3px', opacity: 0.7 }}
                                      onClick={() => handleUnenrollStudent(student.id, c.id)}
                                      title="Desmatricular"
                                    >
                                      ×
                                    </span>
                                  )}
                                </span>
                              ))
                            ) : (
                              <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Sin matrículas</span>
                            )}
                          </div>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                            {user?.role === 'ROLE_ADMIN' && (
                              <>
                                <button 
                                  className="btn btn-secondary" 
                                  style={{ padding: '0.4rem 0.75rem', fontSize: '0.85rem', gap: '0.25rem' }}
                                  onClick={() => {
                                    setEnrollTargetStudent(student);
                                    setShowEnrollModal(true);
                                  }}
                                >
                                  <BookMarked size={14} />
                                  <span>Matricular</span>
                                </button>
                                <button className="btn btn-secondary" style={{ padding: '0.4rem' }} onClick={() => openEditStudent(student)}>
                                  <Edit3 size={14} />
                                </button>
                                <button className="btn btn-danger" style={{ padding: '0.4rem' }} onClick={() => handleDeleteStudent(student.id)}>
                                  <Trash2 size={14} />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>

      {/* Course Modal */}
      {showCourseModal && (
        <div className="modal-overlay">
          <div className="glass-card modal-content">
            <h2 style={{ marginBottom: '1.5rem' }}>{editingCourse ? 'Editar Curso' : 'Crear Nuevo Curso'}</h2>
            <form onSubmit={handleSaveCourse}>
              <div className="form-group">
                <label className="form-label">Nombre del Curso</label>
                <input 
                  type="text" 
                  className="input-field" 
                  value={courseForm.name}
                  onChange={(e) => setCourseForm({ ...courseForm, name: e.target.value })}
                  required 
                />
              </div>

              <div className="form-group">
                <label className="form-label">Descripción</label>
                <textarea 
                  className="input-field" 
                  rows="3"
                  value={courseForm.description}
                  onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Créditos Académicos</label>
                <input 
                  type="number" 
                  className="input-field" 
                  value={courseForm.credits}
                  onChange={(e) => setCourseForm({ ...courseForm, credits: parseInt(e.target.value) || 0 })}
                  min="1"
                  required 
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowCourseModal(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary">Guardar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Student Modal */}
      {showStudentModal && (
        <div className="modal-overlay">
          <div className="glass-card modal-content">
            <h2 style={{ marginBottom: '1.5rem' }}>{editingStudent ? 'Editar Estudiante' : 'Registrar Estudiante'}</h2>
            <form onSubmit={handleSaveStudent}>
              <div className="form-group">
                <label className="form-label">Nombre</label>
                <input 
                  type="text" 
                  className="input-field" 
                  value={studentForm.firstName}
                  onChange={(e) => setStudentForm({ ...studentForm, firstName: e.target.value })}
                  required 
                />
              </div>

              <div className="form-group">
                <label className="form-label">Apellido</label>
                <input 
                  type="text" 
                  className="input-field" 
                  value={studentForm.lastName}
                  onChange={(e) => setStudentForm({ ...studentForm, lastName: e.target.value })}
                  required 
                />
              </div>

              <div className="form-group">
                <label className="form-label">Correo Electrónico</label>
                <input 
                  type="email" 
                  className="input-field" 
                  value={studentForm.email}
                  onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })}
                  required 
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowStudentModal(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary">Registrar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Enroll Modal */}
      {showEnrollModal && (
        <div className="modal-overlay">
          <div className="glass-card modal-content">
            <h2 style={{ marginBottom: '1rem' }}>Matricular Estudiante</h2>
            <p className="form-label" style={{ marginBottom: '1.5rem' }}>
              Inscribir a <strong>{enrollTargetStudent?.firstName} {enrollTargetStudent?.lastName}</strong> en un curso.
            </p>
            <form onSubmit={handleEnrollStudent}>
              <div className="form-group">
                <label className="form-label">Seleccionar Curso</label>
                <select 
                  className="input-field" 
                  value={enrollCourseId}
                  onChange={(e) => setEnrollCourseId(e.target.value)}
                  required
                >
                  <option value="">-- Seleccionar curso --</option>
                  {courses
                    .filter(c => !enrollTargetStudent?.courses?.some(ec => ec.id === c.id))
                    .map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.credits} creds)</option>
                    ))
                  }
                </select>
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => { setShowEnrollModal(false); setEnrollTargetStudent(null); }}>Cancelar</button>
                <button type="submit" className="btn btn-primary" disabled={!enrollCourseId}>Matricular</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
