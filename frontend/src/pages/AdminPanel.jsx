import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

const AdminPanel = () => {
    const [items, setItems] = useState([]);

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

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this item as admin?')) {
            try {
                await api.delete(`/items/${id}`);
                fetchItems();
            } catch (err) {
                console.error('Failed to delete item', err);
            }
        }
    };

    return (
        <div style={styles.container}>
            <header style={styles.header}>
                <h1>Admin Panel - All Items</h1>
                <Link to="/dashboard" style={styles.backLink}>Back to Dashboard</Link>
            </header>

            <main style={styles.main}>
                <table style={styles.table}>
                    <thead>
                        <tr style={styles.tr}>
                            <th style={styles.th}>ID</th>
                            <th style={styles.th}>Name</th>
                            <th style={styles.th}>Description</th>
                            <th style={styles.th}>Owner</th>
                            <th style={styles.th}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.map(item => (
                            <tr key={item.id} style={styles.tr}>
                                <td style={styles.td}>{item.id}</td>
                                <td style={styles.td}>{item.name}</td>
                                <td style={styles.td}>{item.description}</td>
                                <td style={styles.td}>{item.userName} (ID: {item.userId})</td>
                                <td style={styles.td}>
                                    <button onClick={() => handleDelete(item.id)} style={styles.deleteButton}>Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </main>
        </div>
    );
};

const styles = {
    container: { padding: '2rem', maxWidth: '1200px', margin: '0 auto' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' },
    backLink: { padding: '0.5rem 1rem', backgroundColor: '#6c757d', color: '#fff', textDecoration: 'none', borderRadius: '4px' },
    main: { backgroundColor: '#fff', padding: '1.5rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' },
    table: { width: '100%', borderCollapse: 'collapse' },
    th: { textAlign: 'left', padding: '0.75rem', borderBottom: '2px solid #ddd' },
    td: { padding: '0.75rem', borderBottom: '1px solid #ddd' },
    tr: { '&:nth-child(even)': { backgroundColor: '#f9f9f9' } },
    deleteButton: { padding: '0.4rem 0.8rem', backgroundColor: '#dc3545', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }
};

export default AdminPanel;
