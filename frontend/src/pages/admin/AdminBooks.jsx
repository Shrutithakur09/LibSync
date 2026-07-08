import { useState } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import useApi from '../../hooks/useApi';
import api from '../../utils/api';

const AdminBooks = () => {
  const [refreshKey, setRefreshKey] = useState(0);
  const [message, setMessage] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [newBook, setNewBook] = useState({ title: '', author: '', isbn: '', category: '', totalCopies: '', publisher: '', publicationYear: '', description: '' });
  const { data, loading, error } = useApi('/books', [refreshKey]);
  const books = data?.books || [];

  const resetForm = () => {
    setNewBook({ title: '', author: '', isbn: '', category: '', totalCopies: '', publisher: '', publicationYear: '', description: '' });
    setEditingBook(null);
  };

  const handleSaveBook = async () => {
    setActionLoading(true);
    setMessage('');
    try {
      const payload = {
        title: newBook.title,
        author: newBook.author,
        isbn: newBook.isbn,
        category: newBook.category,
        totalCopies: Number(newBook.totalCopies),
        publisher: newBook.publisher,
        publicationYear: newBook.publicationYear || null,
        description: newBook.description,
      };

      if (editingBook) {
        await api.put(`/books/${editingBook.id}`, payload);
        setMessage('Book updated successfully.');
      } else {
        await api.post('/books', payload);
        setMessage('Book added successfully.');
      }

      resetForm();
      setShowForm(false);
      setRefreshKey((prev) => prev + 1);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Unable to save book');
    } finally {
      setActionLoading(false);
    }
  };

  const startEditingBook = (book) => {
    setEditingBook(book);
    setNewBook({
      title: book.title || '',
      author: book.author || '',
      isbn: book.isbn || '',
      category: book.category || '',
      totalCopies: book.total_copies?.toString() || '',
      publisher: book.publisher || '',
      publicationYear: book.publication_year?.toString() || '',
      description: book.description || '',
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    setActionLoading(true);
    setMessage('');
    try {
      await api.delete(`/books/${id}`);
      setMessage('Book removed successfully.');
      setRefreshKey((prev) => prev + 1);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Unable to remove book');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="rounded-3xl bg-white p-6 shadow-soft flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-center">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Manage Books</h2>
            <p className="mt-2 text-slate-500">Add, edit and review library book inventory.</p>
          </div>
          <button onClick={() => {
            resetForm();
            setShowForm((prev) => !prev);
          }} className="rounded-3xl bg-primary px-6 py-3 text-white">
            {showForm ? 'Close Form' : 'Add Book'}
          </button>
        </div>

        {showForm && (
          <div className="rounded-3xl bg-slate-50 p-6 shadow-soft">
            <h3 className="text-lg font-semibold text-slate-900">{editingBook ? 'Edit Book' : 'Add New Book'}</h3>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {[
                { label: 'Title', name: 'title' },
                { label: 'Author', name: 'author' },
                { label: 'ISBN', name: 'isbn' },
                { label: 'Category', name: 'category' },
                { label: 'Total Copies', name: 'totalCopies', type: 'number' },
                { label: 'Publisher', name: 'publisher' },
                { label: 'Publication Year', name: 'publicationYear', type: 'number' },
              ].map((field) => (
                <label key={field.name} className="block">
                  <span className="text-sm text-slate-600">{field.label}</span>
                  <input
                    type={field.type || 'text'}
                    value={newBook[field.name]}
                    onChange={(e) => setNewBook((prev) => ({ ...prev, [field.name]: e.target.value }))}
                    className="mt-2 w-full rounded-3xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-primary"
                  />
                </label>
              ))}
              <label className="block sm:col-span-2">
                <span className="text-sm text-slate-600">Description</span>
                <textarea
                  value={newBook.description}
                  onChange={(e) => setNewBook((prev) => ({ ...prev, description: e.target.value }))}
                  className="mt-2 w-full rounded-3xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-primary"
                />
              </label>
            </div>
            <div className="mt-4 flex justify-end">
              <button
                onClick={handleSaveBook}
                disabled={actionLoading}
                className="rounded-3xl bg-primary px-6 py-3 text-white disabled:opacity-70"
              >
                {actionLoading ? (editingBook ? 'Saving…' : 'Adding…') : editingBook ? 'Save Changes' : 'Add Book'}
              </button>
            </div>
          </div>
        )}

        {message && <div className="rounded-3xl bg-slate-50 p-4 text-slate-700 shadow-soft">{message}</div>}
        {loading && <div className="rounded-3xl bg-white p-6 text-slate-600 shadow-soft">Loading books…</div>}
        {error && <div className="rounded-3xl bg-red-50 p-6 text-red-700 shadow-soft">{error}</div>}

        {!loading && !error && (
          <div className="rounded-3xl bg-white p-6 shadow-soft overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm text-slate-600">
              <thead>
                <tr>
                  <th className="pb-3 font-semibold">Book ID</th>
                  <th className="pb-3 font-semibold">Title</th>
                  <th className="pb-3 font-semibold">Author</th>
                  <th className="pb-3 font-semibold">Category</th>
                  <th className="pb-3 font-semibold">Total Copies</th>
                  <th className="pb-3 font-semibold">Available</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {books.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-6 text-center text-slate-500">No books found.</td>
                  </tr>
                ) : (
                  books.map((book) => (
                    <tr key={book.id} className="border-t border-slate-200">
                      <td className="py-4 font-medium text-slate-900">{book.id}</td>
                      <td>{book.title}</td>
                      <td>{book.author}</td>
                      <td>{book.category}</td>
                      <td>{book.total_copies}</td>
                      <td>{book.available_copies}</td>
                      <td>
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${book.available_copies > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                          {book.available_copies > 0 ? 'Available' : 'Unavailable'}
                        </span>
                      </td>
                      <td className="py-4 space-x-2">
                        <button
                          onClick={() => startEditingBook(book)}
                          className="rounded-3xl bg-slate-100 px-4 py-2 text-slate-700 hover:bg-slate-200"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(book.id)}
                          disabled={actionLoading}
                          className="rounded-3xl bg-danger px-4 py-2 text-white hover:bg-red-600 disabled:opacity-70"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardShell>
  );
};

export default AdminBooks;
