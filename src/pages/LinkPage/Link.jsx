import React, { useState, useEffect, useRef } from "react";
import { useParams, Link as RouterLink } from "react-router-dom";
import { Link, Search, Plus, ExternalLink, EyeOff, Loader2, BookMarked, ArrowLeft } from "lucide-react";
import { getLinksByTopicService, searchLinksService, createLinkService, hideLinkService } from "../../service/link.service";

const LinkPage = () => {
    const { topicId } = useParams();

    const [links, setLinks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [isSearching, setIsSearching] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Create Link Form State
    const [linkName, setLinkName] = useState("");
    const [linkUrl, setLinkUrl] = useState("");
    const [linkSource, setLinkSource] = useState("External");
    const [whereToApply, setWhereToApply] = useState("Life");
    const [createLoading, setCreateLoading] = useState(false);

    //modal
    const [confirmHideModal, setConfirmHideModal] = useState(false);
    const [selectedLinkId, setSelectedLinkId] = useState(null);
    const confirmDialogRef = useRef(null);

    const dialogRef = useRef(null);

    useEffect(() => {
        // If we have a search query, run search instead of topic fetch
        if (searchQuery.trim()) {
            const delayDebounceFn = setTimeout(() => {
                handleSearch();
            }, 500);
            return () => clearTimeout(delayDebounceFn);
        } else {
            fetchLinks();
        }
    }, [topicId, searchQuery]);
    useEffect(() => {
        if (confirmHideModal && confirmDialogRef.current) {
            confirmDialogRef.current.showModal();
        } else if (!confirmHideModal && confirmDialogRef.current) {
            confirmDialogRef.current.close();
        }
    }, [confirmHideModal]);
    useEffect(() => {
        if (isModalOpen && dialogRef.current) {
            dialogRef.current.showModal();
        } else if (!isModalOpen && dialogRef.current) {
            dialogRef.current.close();
        }
    }, [isModalOpen]);

    const fetchLinks = async () => {
        try {
            setLoading(true);
            setIsSearching(false);
            const data = await getLinksByTopicService(topicId);
            setLinks(data);
            setError(null);
        } catch (err) {
            console.error(err);
            setError("Failed to fetch links. Ensure you are logged in and topic exists.");
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = async () => {
        if (!searchQuery.trim()) return;
        try {
            setLoading(true);
            setIsSearching(true);
            const data = await searchLinksService(searchQuery);
            // Filter out links that don't belong to this topic locally
            // (Backend /search searches all topics)
            const topicSpecificResults = data.filter(link => link.topicId.toString() === topicId);
            setLinks(topicSpecificResults);
            setError(null);
        } catch (err) {
            console.error(err);
            setError("Search failed.");
        } finally {
            setLoading(false);
        }
    };

    const handleCreateLink = async (e) => {
        e.preventDefault();
        if (!linkName.trim() || !linkUrl.trim()) return;

        try {
            setCreateLoading(true);
            await createLinkService({
                linkName,
                linkUrl,
                topicId,
                linkSource,
                whereToApply,
            });
            await fetchLinks();
            closeModal();
        } catch (err) {
            console.error(err);
            setError("Failed to create link");
        } finally {
            setCreateLoading(false);
        }
    };

    const handleHideLink = async () => {
        try {
            await hideLinkService(selectedLinkId);

            setLinks(links.filter(l => l._id !== selectedLinkId));

            setConfirmHideModal(false);
            setSelectedLinkId(null);

        } catch (err) {
            console.error(err);
            alert("Failed to hide link.");
        }
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setLinkName("");
        setLinkUrl("");
        setLinkSource("External");
        setWhereToApply("Life");
    };

    return (
        <div>
            <RouterLink to="/topics" className="btn btn-secondary" style={{ marginBottom: "2rem", width: "fit-content" }}>
                <ArrowLeft size={16} />
                Back to Topics
            </RouterLink>

            <div className="flex-between mb-8" style={{ alignItems: "flex-end" }}>
                <div>
                    <h1>Saved Links</h1>
                    <p className="subtitle">View and manage resources for this topic</p>
                </div>
                <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
                    <Plus size={18} />
                    Add Link
                </button>
            </div>

            <div className="search-container">
                <Search className="search-icon" size={20} />
                <input
                    type="text"
                    className="search-input"
                    placeholder="Search by title, tags, or notes..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>

            {error && (
                <div className="mb-8 p-4" style={{ background: "rgba(239, 68, 68, 0.1)", color: "var(--danger)", borderRadius: "8px", border: "1px solid rgba(239,68,68,0.2)" }}>
                    {error}
                </div>
            )}

            {loading ? (
                <div className="flex-center" style={{ minHeight: "40vh" }}>
                    <Loader2 className="loader" size={40} />
                </div>
            ) : links.length === 0 ? (
                <div className="empty-state">
                    <BookMarked size={48} className="empty-state-icon" style={{ margin: "0 auto 1rem" }} />
                    <h2>{isSearching ? "No results found" : "No links saved yet"}</h2>
                    <p className="subtitle" style={{ marginBottom: "1.5rem" }}>
                        {isSearching ? "Try adjusting your search terms" : "Save your first useful resource here."}
                    </p>
                    {!isSearching && (
                        <button className="btn btn-secondary" onClick={() => setIsModalOpen(true)}>
                            <Plus size={18} />
                            Add First Link
                        </button>
                    )}
                </div>
            ) : (
                <div className="grid-3">
                    {links.map((link) => (
                        <a
                            key={link._id}
                            href={link.linkUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ textDecoration: 'none', color: 'inherit' }}
                        >
                            <div className="glass-card clickable" style={{ height: "100%", display: "flex", flexDirection: "column" }}>
                                <div className="flex-between mb-4">
                                    <div className="btn-icon" style={{ background: "rgba(16, 185, 129, 0.1)", color: "var(--success)" }}>
                                        <Link size={20} />
                                    </div>
                                    <button
                                        className="btn-icon"
                                        title="Hide Link"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            setSelectedLinkId(link._id);
                                            setConfirmHideModal(true);
                                        }}
                                    >
                                        <EyeOff size={18} />
                                    </button>
                                </div>

                                <h2 style={{ fontSize: "1.1rem", marginBottom: "0.25rem" }}>{link.linkName}</h2>
                                <p style={{ color: "var(--accent-primary)", fontSize: "0.875rem", marginBottom: "1.5rem", wordBreak: "break-all" }}>
                                    {link.linkUrl.replace(/^https?:\/\//, '').substring(0, 35)}...
                                </p>

                                <div style={{ marginTop: "auto", display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                                    {link.linkSource && (
                                        <span className="badge badge-info">{link.linkSource}</span>
                                    )}
                                    {link.whereToApply && (
                                        <span className="badge badge-success">{link.whereToApply}</span>
                                    )}
                                </div>
                            </div>
                        </a>
                    ))}
                </div>
            )}

            {/* Create Link Modal */}
            <dialog ref={dialogRef} onCancel={closeModal}>
                <div className="dialog-content">
                    <div className="dialog-header">
                        <h2>Add New Link</h2>
                        <button className="btn-icon" onClick={closeModal} type="button">×</button>
                    </div>
                    <form onSubmit={handleCreateLink}>
                        <div className="input-group">
                            <label className="input-label" htmlFor="linkName">Title</label>
                            <input
                                id="linkName"
                                type="text"
                                className="glass-input"
                                placeholder="e.g. React Documentation"
                                value={linkName}
                                onChange={(e) => setLinkName(e.target.value)}
                                required
                                autoFocus
                            />
                        </div>

                        <div className="input-group">
                            <label className="input-label" htmlFor="linkUrl">URL</label>
                            <input
                                id="linkUrl"
                                type="url"
                                className="glass-input"
                                placeholder="https://..."
                                value={linkUrl}
                                onChange={(e) => setLinkUrl(e.target.value)}
                                required
                            />
                        </div>

                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                            <div className="input-group">
                                <label className="input-label" htmlFor="source">Source</label>
                                <select
                                    id="source"
                                    className="glass-input"
                                    value={linkSource}
                                    onChange={(e) => setLinkSource(e.target.value)}
                                >
                                    <option value="WatchTower">WatchTower</option>
                                    <option value="Awake">Awake</option>
                                    <option value="Book">Book</option>
                                    <option value="Literature">Literature</option>
                                    <option value="Video">Video</option>
                                    <option value="Bible">Bible</option>
                                    <option value="External">External</option>
                                </select>
                            </div>

                            <div className="input-group">
                                <label className="input-label" htmlFor="application">Application</label>
                                <select
                                    id="application"
                                    className="glass-input"
                                    value={whereToApply}
                                    onChange={(e) => setWhereToApply(e.target.value)}
                                >
                                    <option value="Ministry">Ministry</option>
                                    <option value="Life">Life</option>
                                    <option value="Congregation">Congregation</option>
                                    <option value="Field Work">Field Work</option>
                                    <option value="Study/Return Visit">Study/Return Visit</option>
                                </select>
                            </div>
                        </div>

                        <div className="dialog-footer">
                            <button type="button" className="btn btn-secondary" onClick={closeModal} disabled={createLoading}>
                                Cancel
                            </button>
                            <button type="submit" className="btn btn-primary" disabled={createLoading || !linkName.trim() || !linkUrl.trim()}>
                                {createLoading ? <Loader2 className="loader" size={18} /> : 'Save Link'}
                            </button>
                        </div>
                    </form>
                </div>
            </dialog>

            <dialog ref={confirmDialogRef}  >
                <div className="dialog-content">
                    <div className="dialog-header">
                        <h2>Hide Link</h2>
                    </div>

                    <p style={{ marginBottom: "1.5rem" }}>
                        Are you sure you want to hide this link?
                        You can restore it later if needed.
                    </p>

                    <div className="dialog-footer">
                        <button
                            className="btn btn-secondary"
                            onClick={() => {
                                setConfirmHideModal(false);
                                setSelectedLinkId(null);
                            }}
                        >
                            Cancel
                        </button>

                        <button
                            className="btn btn-danger"
                            onClick={handleHideLink}
                        >
                            Confirm Hide
                        </button>
                    </div>
                </div>
            </dialog>
        </div>
    );
};

export default LinkPage;
