import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import api from '../api/axios';

const Dashboard = () => {
    const [items, setItems] = useState([]);
    const [newItem, setNewItem] = useState({ name: '', description: '' });
    const [editingItem, setEditingItem] = useState(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        fetchItems();
    }, []);

    const fetchItems = async () => {
        try {
            const response = await api.get('/items');
            setItems(response.data);
        } catch (err) {
            console.error('Failed to fetch items', err);
        }
    };

    const handleGenerateDescription = async () => {
        const name = editingItem ? editingItem.name : newItem.name;
        if (!name) {
            alert('Please enter a name first');
            return;
        }
        
        setIsGenerating(true);
        try {
            const response = await api.post(`/ai/generate-description?name=${encodeURIComponent(name)}`);
            if (editingItem) {
                setEditingItem({ ...editingItem, description: response.data });
            } else {
                setNewItem({ ...newItem, description: response.data });
            }
        } catch (err) {
            console.error('Failed to generate description', err);
            alert('Could not generate description');
        } finally {
            setIsGenerating(false);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await api.post('/items', newItem);
            setNewItem({ name: '', description: '' });
            fetchItems();
        } catch (err) {
            console.error('Failed to create item', err);
            alert(err.response?.data?.error || 'Failed to create item');
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            await api.put(`/items/${editingItem.id}`, editingItem);
            setEditingItem(null);
            fetchItems();
        } catch (err) {
            console.error('Failed to update item', err);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure?')) {
            try {
                await api.delete(`/items/${id}`);
                fetchItems();
            } catch (err) {
                console.error('Failed to delete item', err);
            }
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div style={styles.container}>
            <header style={styles.header}>
                <h1>Welcome, {user?.name || 'User'}</h1>
                <div>
                    {user?.role === 'ADMIN' && <Link to="/admin" style={styles.adminLink}>Admin Panel</Link>}
                    <button onClick={handleLogout} style={styles.logoutButton}>Logout</button>
                </div>
            </header>

            <main style={styles.main}>
                <section style={styles.formSection}>
                    <h3>{editingItem ? 'Edit Item' : 'Create New Item'}</h3>
                    <form onSubmit={editingItem ? handleUpdate : handleCreate} style={styles.form}>
                        <input 
                            type="text" 
                            placeholder="Name" 
                            value={editingItem ? editingItem.name : newItem.name} 
                            onChange={(e) => editingItem ? setEditingItem({...editingItem, name: e.target.value}) : setNewItem({...newItem, name: e.target.value})}
                            required 
                            style={styles.input}
                        />
                        <div style={styles.descriptionWrapper}>
                            <input 
                                type="text" 
                                placeholder="Description (leave empty to auto-generate)" 
                                value={editingItem ? editingItem.description : newItem.description} 
                                onChange={(e) => editingItem ? setEditingItem({...editingItem, description: e.target.value}) : setNewItem({...newItem, description: e.target.value})}
                                maxLength={255}
                                style={styles.input}
                            />
                            <button 
                                type="button" 
                                onClick={handleGenerateDescription} 
                                disabled={isGenerating} 
                                style={styles.aiButton}
                            >
                                {isGenerating ? '...' : '✨ AI'}
                            </button>
                        </div>
                        <button type="submit" style={styles.button}>
                            {editingItem ? 'Update' : 'Create'}
                        </button>
                        {editingItem && <button type="button" onClick={() => setEditingItem(null)} style={styles.cancelButton}>Cancel</button>}
                    </form>
                </section>

                <section style={styles.listSection}>
                    <h3>Your Items</h3>
                    <div style={styles.grid}>
                        {items.map(item => (
                            <div key={item.id} style={styles.card}>
                                <h4>{item.name}</h4>
                                <p>{item.description}</p>
                                <div style={styles.cardActions}>
                                    <button onClick={() => setEditingItem(item)} style={styles.editButton}>Edit</button>
                                    <button onClick={() => handleDelete(item.id)} style={styles.deleteButton}>Delete</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </main>
        </div>
    );
};

const styles = {
    container: { padding: '2rem', maxWidth: '1200px', margin: '0 auto' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', borderBottom: '1px solid #ddd', paddingBottom: '1rem' },
    logoutButton: { padding: '0.5rem 1rem', backgroundColor: '#dc3545', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' },
    adminLink: { marginRight: '1rem', color: '#007bff', textDecoration: 'none', fontWeight: 'bold' },
    main: { display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' },
    formSection: { backgroundColor: '#fff', padding: '1.5rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' },
    form: { display: 'flex', flexDirection: 'column', gap: '1rem' },
    descriptionWrapper: { display: 'flex', gap: '0.5rem', alignItems: 'center' },
    input: { padding: '0.75rem', borderRadius: '4px', border: '1px solid #ccc', flex: 1 },
    aiButton: { padding: '0.75rem', backgroundColor: '#6f42c1', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', whiteSpace: 'nowrap' },
    button: { padding: '0.75rem', backgroundColor: '#007bff', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' },
    cancelButton: { padding: '0.75rem', backgroundColor: '#6c757d', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' },
    listSection: { backgroundColor: '#fff', padding: '1.5rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' },
    grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem' },
    card: { border: '1px solid #ddd', padding: '1rem', borderRadius: '4px' },
    cardActions: { marginTop: '1rem', display: 'flex', gap: '0.5rem' },
    editButton: { padding: '0.4rem 0.8rem', backgroundColor: '#ffc107', border: 'none', borderRadius: '4px', cursor: 'pointer' },
    deleteButton: { padding: '0.4rem 0.8rem', backgroundColor: '#dc3545', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }
};

export default Dashboard;
