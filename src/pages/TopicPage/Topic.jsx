import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Plus, Folder, Loader2 } from "lucide-react";
import { getTopicsService, createTopicService } from "../../service/topic.service";

const Topic = () => {
    const [topics, setTopics] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Form State
    const [topicName, setTopicName] = useState("");
    const [topicImportance, setTopicImportance] = useState(3);
    const [createLoading, setCreateLoading] = useState(false);

    const dialogRef = useRef(null);

    useEffect(() => {
        fetchTopics();
    }, []);

    useEffect(() => {
        if (isModalOpen && dialogRef.current) {
            dialogRef.current.showModal();
        } else if (!isModalOpen && dialogRef.current) {
            dialogRef.current.close();
        }
    }, [isModalOpen]);

    const fetchTopics = async () => {
        try {
            setLoading(true);
            const data = await getTopicsService();
            setTopics(data);
            setError(null);
        } catch (err) {
            console.error(err);
            setError("Failed to fetch topics. Please ensure you are logged in.");
        } finally {
            setLoading(false);
        }
    };

    const handleCreateTopic = async (e) => {
        e.preventDefault();
        if (!topicName.trim()) return;

        try {
            setCreateLoading(true);
            const newTopic = await createTopicService({
                topicName,
                topicImportance: Number(topicImportance),
            });
            // The API currently returns a slightly different structure format on creation vs aggregation
            // Reload topics entirely to maintain consistency and link count
            await fetchTopics();
            closeModal();
        } catch (err) {
            console.error(err);
            setError("Failed to create topic");
        } finally {
            setCreateLoading(false);
        }
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setTopicName("");
        setTopicImportance(3);
    };

    if (loading && topics.length === 0) {
        return (
            <div className="flex-center" style={{ minHeight: "60vh" }}>
                <Loader2 className="loader" size={40} />
            </div>
        );
    }

    return (
        <div>
            <div className="flex-between mb-8">
                <div>
                    <h1>Your Topics</h1>
                    <p className="subtitle">Organize and manage your resource libraries</p>
                </div>
                <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
                    <Plus size={18} />
                    New Topic
                </button>
            </div>

            {error && (
                <div className="mb-8 p-4" style={{ background: "rgba(239, 68, 68, 0.1)", color: "var(--danger)", borderRadius: "8px", border: "1px solid rgba(239,68,68,0.2)" }}>
                    {error}
                </div>
            )}

            {topics.length === 0 && !loading ? (
                <div className="empty-state">
                    <Folder size={48} className="empty-state-icon" style={{ margin: "0 auto 1rem" }} />
                    <h2>No topics found</h2>
                    <p className="subtitle" style={{ marginBottom: "1.5rem" }}>Get started by creating your first topic folder.</p>
                    <button className="btn btn-secondary" onClick={() => setIsModalOpen(true)}>
                        <Plus size={18} />
                        Create Topic
                    </button>
                </div>
            ) : (
                <div className="grid-3">
                    {topics.map((topic) => (
                        <Link
                            key={topic._id}
                            to={`/topics/${topic._id}/links`}
                            style={{ textDecoration: 'none', color: 'inherit' }}
                        >
                            <div className="glass-card clickable" style={{ height: "100%", display: "flex", flexDirection: "column" }}>
                                <div className="flex-between mb-4">
                                    <div className="btn-icon" style={{ background: "rgba(99, 102, 241, 0.1)", color: "var(--accent-primary)", pointerEvents: "none" }}>
                                        <Folder size={24} />
                                    </div>
                                    <span className={`badge ${topic.topicImportance >= 5 ? 'badge-info' : 'badge-success'}`}>
                                        Priority: {topic.topicImportance}
                                    </span>
                                </div>
                                <h2 style={{ marginBottom: "0.5rem" }}>{topic.topicName}</h2>
                                <div style={{ marginTop: "auto", paddingTop: "1rem", color: "var(--text-secondary)", fontSize: "0.875rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                                    <span>•</span> {topic.linkCount || 0} links saved
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}

            {/* Create Topic Modal */}
            <dialog ref={dialogRef} onCancel={closeModal}>
                <div className="dialog-content">
                    <div className="dialog-header">
                        <h2>Create New Topic</h2>
                        <button className="btn-icon" onClick={closeModal} type="button">×</button>
                    </div>
                    <form onSubmit={handleCreateTopic}>
                        <div className="input-group">
                            <label className="input-label" htmlFor="topicName">Topic Name</label>
                            <input
                                id="topicName"
                                type="text"
                                className="glass-input"
                                placeholder="e.g. Ministry Resources"
                                value={topicName}
                                onChange={(e) => setTopicName(e.target.value)}
                                required
                                autoFocus
                            />
                        </div>

                        <div className="input-group">
                            <label className="input-label" htmlFor="topicImportance">Importance Level (1-6)</label>
                            <input
                                id="topicImportance"
                                type="number"
                                min="1"
                                max="6"
                                className="glass-input"
                                value={topicImportance}
                                onChange={(e) => setTopicImportance(e.target.value)}
                            />
                        </div>

                        <div className="dialog-footer">
                            <button type="button" className="btn btn-secondary" onClick={closeModal} disabled={createLoading}>
                                Cancel
                            </button>
                            <button type="submit" className="btn btn-primary" disabled={createLoading || !topicName.trim()}>
                                {createLoading ? <Loader2 className="loader" size={18} /> : 'Create Topic'}
                            </button>
                        </div>
                    </form>
                </div>
            </dialog>
        </div>
    );
};

export default Topic;
