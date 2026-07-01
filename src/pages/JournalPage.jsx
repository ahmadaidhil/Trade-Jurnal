import { useState } from 'react';
import {
  BookOpen,
  PlusCircle,
  Edit3,
  Trash2,
  Save,
  X,
  Calendar,
  Smile,
  Meh,
  Frown,
  Heart,
  Zap,
} from 'lucide-react';
import {
  getJournalEntries,
  addJournalEntry,
  updateJournalEntry,
  deleteJournalEntry,
} from '../utils/storage';
import ConfirmDialog from '../components/ConfirmDialog';
import './JournalPage.css';

const MOODS = [
  { value: 'great', label: 'Luar Biasa', icon: Zap, color: 'var(--color-profit)' },
  { value: 'good', label: 'Baik', icon: Smile, color: '#22c55e' },
  { value: 'neutral', label: 'Netral', icon: Meh, color: 'var(--text-muted)' },
  { value: 'bad', label: 'Buruk', icon: Frown, color: 'var(--color-warning)' },
  { value: 'terrible', label: 'Sangat Buruk', icon: Heart, color: 'var(--color-loss)' },
];

export default function JournalPage() {
  const [entries, setEntries] = useState(getJournalEntries());
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    title: '',
    content: '',
    mood: 'neutral',
  });

  const refreshEntries = () => setEntries(getJournalEntries());

  const resetForm = () => {
    setForm({
      date: new Date().toISOString().split('T')[0],
      title: '',
      content: '',
      mood: 'neutral',
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (entry) => {
    setForm({
      date: entry.date || '',
      title: entry.title || '',
      content: entry.content || '',
      mood: entry.mood || 'neutral',
    });
    setEditingId(entry.id);
    setShowForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.content.trim()) return;

    if (editingId) {
      updateJournalEntry(editingId, form);
    } else {
      addJournalEntry(form);
    }
    refreshEntries();
    resetForm();
  };

  const handleDelete = (id) => {
    deleteJournalEntry(id);
    refreshEntries();
    setDeleteTarget(null);
  };

  const getMoodInfo = (mood) => MOODS.find(m => m.value === mood) || MOODS[2];

  const sortedEntries = [...entries].sort(
    (a, b) => new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt)
  );

  return (
    <div className="page journal-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Jurnal Harian</h1>
          <p className="page-subtitle">
            Catat refleksi, pelajaran, dan mindset trading harian Anda.
          </p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => { resetForm(); setShowForm(true); }}
        >
          <PlusCircle size={18} />
          Tulis Jurnal
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="card journal-page__form animate-slide-down">
          <div className="card-header">
            <h3 className="card-title">
              {editingId ? '✏️ Edit Jurnal' : '📝 Jurnal Baru'}
            </h3>
            <button className="btn btn-ghost btn-icon" onClick={resetForm}>
              <X size={18} />
            </button>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="form-row" style={{ marginBottom: '16px' }}>
              <div className="form-group">
                <label className="form-label">Tanggal</label>
                <input
                  className="form-input"
                  type="date"
                  value={form.date}
                  onChange={e => setForm({ ...form, date: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Judul (Opsional)</label>
                <input
                  className="form-input"
                  type="text"
                  placeholder="cth: Evaluasi Minggu Ini"
                  value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                />
              </div>
            </div>

            {/* Mood Selector */}
            <div className="form-group" style={{ marginBottom: '16px' }}>
              <label className="form-label">Mood Hari Ini</label>
              <div className="journal-page__mood-selector">
                {MOODS.map(mood => {
                  const Icon = mood.icon;
                  return (
                    <button
                      key={mood.value}
                      type="button"
                      className={`journal-page__mood-btn ${form.mood === mood.value ? 'active' : ''}`}
                      onClick={() => setForm({ ...form, mood: mood.value })}
                      style={form.mood === mood.value ? { borderColor: mood.color, color: mood.color } : {}}
                    >
                      <Icon size={20} />
                      <span>{mood.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '16px' }}>
              <label className="form-label">Isi Jurnal</label>
              <textarea
                className="form-textarea"
                rows={6}
                placeholder="Apa yang terjadi hari ini? Pelajaran apa yang didapat? Apa rencana ke depan?..."
                value={form.content}
                onChange={e => setForm({ ...form, content: e.target.value })}
              />
            </div>

            <div className="flex gap-3">
              <button className="btn btn-primary" type="submit">
                <Save size={16} />
                {editingId ? 'Simpan Perubahan' : 'Simpan Jurnal'}
              </button>
              <button className="btn btn-secondary" type="button" onClick={resetForm}>
                Batal
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Entries List */}
      <div className="journal-page__entries">
        {sortedEntries.length > 0 ? (
          sortedEntries.map((entry, index) => {
            const moodInfo = getMoodInfo(entry.mood);
            const MoodIcon = moodInfo.icon;
            return (
              <div
                key={entry.id}
                className={`card journal-page__entry animate-slide-up stagger-${Math.min(index + 1, 6)}`}
              >
                <div className="journal-page__entry-header">
                  <div className="journal-page__entry-date">
                    <Calendar size={14} />
                    {entry.date
                      ? new Date(entry.date + 'T00:00:00').toLocaleDateString('id-ID', {
                          weekday: 'long',
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })
                      : '-'}
                  </div>
                  <div className="journal-page__entry-mood" style={{ color: moodInfo.color }}>
                    <MoodIcon size={18} />
                    <span>{moodInfo.label}</span>
                  </div>
                </div>

                {entry.title && (
                  <h3 className="journal-page__entry-title">{entry.title}</h3>
                )}

                <p className="journal-page__entry-content">{entry.content}</p>

                <div className="journal-page__entry-actions">
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => handleEdit(entry)}
                  >
                    <Edit3 size={14} /> Edit
                  </button>
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => setDeleteTarget(entry)}
                    style={{ color: 'var(--color-loss)' }}
                  >
                    <Trash2 size={14} /> Hapus
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="card">
            <div className="empty-state">
              <BookOpen size={48} />
              <h3>Belum Ada Jurnal</h3>
              <p>
                Mulai tulis refleksi harian Anda. Konsistensi dalam jurnaling akan
                membantu Anda menjadi trader yang lebih disiplin.
              </p>
              <button
                className="btn btn-primary mt-4"
                onClick={() => setShowForm(true)}
              >
                <PlusCircle size={18} /> Tulis Jurnal Pertama
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation */}
      {deleteTarget && (
        <ConfirmDialog
          title="Hapus Jurnal"
          message="Apakah Anda yakin ingin menghapus entry jurnal ini? Aksi ini tidak dapat dibatalkan."
          danger
          onConfirm={() => handleDelete(deleteTarget.id)}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
