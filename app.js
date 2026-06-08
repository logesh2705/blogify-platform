// 1. MOCK DATABASE INITIALIZATION (LOCAL STORAGE)
const DB_KEYS = {
    USERS: 'nexblog_users',
    POSTS: 'nexblog_posts',
    COMMENTS: 'nexblog_comments',
    SESSION: 'nexblog_current_user',
    SYNC_KEY: 'nexblog_db_updated'
};

// Seed database if empty
if (!localStorage.getItem(DB_KEYS.USERS)) {
    localStorage.setItem(DB_KEYS.USERS, JSON.stringify({}));
}
if (!localStorage.getItem(DB_KEYS.COMMENTS)) {
    localStorage.setItem(DB_KEYS.COMMENTS, JSON.stringify([]));
}

// Seed Posts if empty
if (!localStorage.getItem(DB_KEYS.POSTS)) {
    const initialPosts = [
        {
            id: 'post_1',
            userId: 'usr_seed1',
            username: 'Alex Rivera',
            title: 'The Future of Quantum Computing',
            excerpt: 'Exploring how quantum bits (qubits) will revolutionize cybersecurity, cryptography, and artificial intelligence in the next decade.',
            content: `<p>Quantum computing represents a fundamental shift in how we process information. While traditional computers rely on bits that represent either a 0 or a 1, quantum computers leverage the principles of quantum mechanics—specifically superposition and entanglement—to process complex datasets at speeds unimaginable with classical supercomputers.</p>
                      <p>Superposition allows a quantum bit, or qubit, to exist in multiple states simultaneously. Entanglement links qubits together, meaning the state of one qubit instantly influences another, no matter the distance. Together, these features enable massive parallel processing capability.</p>
                      <p>In the coming years, quantum computing will unlock new frontiers in drug discovery, financial modeling, and cryptographic systems. However, it also poses a significant threat to current encryption methods, prompting the urgent development of post-quantum cryptography.</p>`,
            category: 'Tech',
            createdAt: new Date(Date.now() - 3600000 * 24 * 2).toISOString() // 2 days ago
        },
        {
            id: 'post_2',
            userId: 'usr_seed2',
            username: 'Sarah Chen',
            title: 'Mastering Asynchronous JavaScript',
            excerpt: 'A deep dive into Promises, async/await, and event loops to write cleaner, non-blocking software architectures.',
            content: `<p>Asynchronous programming is at the core of modern JavaScript development. Because JavaScript is single-threaded, it relies on an event-driven architecture to perform non-blocking operations like fetching data from APIs or reading database entries.</p>
                      <p>Historically, developers managed async tasks using callbacks, which frequently led to "callback hell"—deeply nested, unmaintainable code structures. The introduction of Promises in ES6 provided a cleaner abstraction, allowing chaining of operations using <code>.then()</code> and <code>.catch()</code>.</p>
                      <p>Today, the gold standard is <code>async/await</code>, which allows you to write asynchronous code that reads like synchronous code, making debugging and error handling with try-catch blocks significantly easier.</p>`,
            category: 'Coding',
            createdAt: new Date(Date.now() - 3600000 * 5).toISOString() // 5 hours ago
        }
    ];
    localStorage.setItem(DB_KEYS.POSTS, JSON.stringify(initialPosts));
}

// Seed initial comments if empty
const posts = JSON.parse(localStorage.getItem(DB_KEYS.POSTS));
const existingComments = JSON.parse(localStorage.getItem(DB_KEYS.COMMENTS));
if (existingComments.length === 0 && posts.length > 0) {
    const initialComments = [
        {
            id: 'comm_1',
            postId: 'post_1',
            userId: 'usr_guest',
            username: 'David Miller',
            text: 'Fascinating article! The security implications of quantum algorithms like Shor’s algorithm are indeed concerning. Excellent summary.',
            createdAt: new Date(Date.now() - 3600000 * 24).toISOString() // 1 day ago
        },
        {
            id: 'comm_2',
            postId: 'post_2',
            userId: 'usr_guest2',
            username: 'Elena Rostova',
            text: 'Async/await completely transformed how I structure frontend API requests. Thanks for the detailed explanation!',
            createdAt: new Date(Date.now() - 3600000 * 2).toISOString() // 2 hours ago
        }
    ];
    localStorage.setItem(DB_KEYS.COMMENTS, JSON.stringify(initialComments));
}

// 2. MOCK API SERVICE (ASYNCHRONOUS PROMISES)
const MockBlogApiService = {
    _delay(ms = 250) {
        return new Promise(resolve => setTimeout(resolve, ms));
    },

    _triggerSync() {
        localStorage.setItem(DB_KEYS.SYNC_KEY, Date.now().toString());
    },

    // Authentication APIs
    async register(username, password) {
        await this._delay(350);
        const users = JSON.parse(localStorage.getItem(DB_KEYS.USERS));
        
        if (users[username]) {
            throw new Error('Username already taken.');
        }

        users[username] = {
            id: 'usr_' + Math.random().toString(36).substr(2, 9),
            password: btoa(password)
        };

        localStorage.setItem(DB_KEYS.USERS, JSON.stringify(users));
        return { success: true };
    },

    async login(username, password) {
        await this._delay(350);
        const users = JSON.parse(localStorage.getItem(DB_KEYS.USERS));
        const user = users[username];

        if (!user || user.password !== btoa(password)) {
            throw new Error('Invalid username or password.');
        }

        const session = {
            userId: user.id,
            username: username,
            token: 'tok_' + btoa(username + ':' + user.id)
        };

        localStorage.setItem(DB_KEYS.SESSION, JSON.stringify(session));
        return { success: true, user: session };
    },

    async logout() {
        localStorage.removeItem(DB_KEYS.SESSION);
        return { success: true };
    },

    getCurrentUser() {
        const session = localStorage.getItem(DB_KEYS.SESSION);
        return session ? JSON.parse(session) : null;
    },

    // Posts CRUD
    async getPosts() {
        await this._delay(200);
        return JSON.parse(localStorage.getItem(DB_KEYS.POSTS));
    },

    async getPostById(postId) {
        await this._delay(200);
        const posts = JSON.parse(localStorage.getItem(DB_KEYS.POSTS));
        return posts.find(p => p.id === postId) || null;
    },

    async createPost(postData) {
        await this._delay(300);
        const user = this.getCurrentUser();
        if (!user) throw new Error('Unauthorized');

        const posts = JSON.parse(localStorage.getItem(DB_KEYS.POSTS));
        const newPost = {
            id: 'post_' + Math.random().toString(36).substr(2, 9),
            userId: user.userId,
            username: user.username,
            title: postData.title,
            excerpt: postData.excerpt,
            content: postData.content,
            category: postData.category,
            createdAt: new Date().toISOString()
        };

        posts.unshift(newPost);
        localStorage.setItem(DB_KEYS.POSTS, JSON.stringify(posts));
        this._triggerSync();
        return newPost;
    },

    async updatePost(postId, postData) {
        await this._delay(300);
        const user = this.getCurrentUser();
        if (!user) throw new Error('Unauthorized');

        const posts = JSON.parse(localStorage.getItem(DB_KEYS.POSTS));
        const index = posts.findIndex(p => p.id === postId && p.userId === user.userId);

        if (index === -1) throw new Error('Post not found or unauthorized');

        posts[index] = { ...posts[index], ...postData };
        localStorage.setItem(DB_KEYS.POSTS, JSON.stringify(posts));
        this._triggerSync();
        return posts[index];
    },

    async deletePost(postId) {
        await this._delay(200);
        const user = this.getCurrentUser();
        if (!user) throw new Error('Unauthorized');

        let posts = JSON.parse(localStorage.getItem(DB_KEYS.POSTS));
        // Ensure only author can delete
        const post = posts.find(p => p.id === postId);
        if (!post) throw new Error('Post not found');
        if (post.userId !== user.userId) throw new Error('Unauthorized to delete this post');

        posts = posts.filter(p => p.id !== postId);
        localStorage.setItem(DB_KEYS.POSTS, JSON.stringify(posts));

        // Cleanup comments of deleted post
        let comments = JSON.parse(localStorage.getItem(DB_KEYS.COMMENTS));
        comments = comments.filter(c => c.postId !== postId);
        localStorage.setItem(DB_KEYS.COMMENTS, JSON.stringify(comments));

        this._triggerSync();
        return { success: true };
    },

    // Comments APIs
    async getComments(postId) {
        await this._delay(150);
        const comments = JSON.parse(localStorage.getItem(DB_KEYS.COMMENTS));
        return comments.filter(c => c.postId === postId);
    },

    async addComment(postId, text) {
        await this._delay(200);
        const user = this.getCurrentUser();
        if (!user) throw new Error('Must be logged in to comment');

        const comments = JSON.parse(localStorage.getItem(DB_KEYS.COMMENTS));
        const newComment = {
            id: 'comm_' + Math.random().toString(36).substr(2, 9),
            postId: postId,
            userId: user.userId,
            username: user.username,
            text: text,
            createdAt: new Date().toISOString()
        };

        comments.push(newComment);
        localStorage.setItem(DB_KEYS.COMMENTS, JSON.stringify(comments));
        this._triggerSync();
        return newComment;
    },

    async deleteComment(commentId) {
        await this._delay(150);
        const user = this.getCurrentUser();
        if (!user) throw new Error('Unauthorized');

        const comments = JSON.parse(localStorage.getItem(DB_KEYS.COMMENTS));
        const posts = JSON.parse(localStorage.getItem(DB_KEYS.POSTS));

        const index = comments.findIndex(c => c.id === commentId);
        if (index === -1) throw new Error('Comment not found');

        const comment = comments[index];
        const post = posts.find(p => p.id === comment.postId);

        // Allow delete if user is comment owner OR post author
        const isOwner = comment.userId === user.userId;
        const isPostAuthor = post && post.userId === user.userId;

        if (!isOwner && !isPostAuthor) {
            throw new Error('Unauthorized to delete this comment');
        }

        comments.splice(index, 1);
        localStorage.setItem(DB_KEYS.COMMENTS, JSON.stringify(comments));
        this._triggerSync();
        return { success: true };
    }
};

// 3. FRONTEND NAVIGATION & STATE
let activeView = 'feed'; // 'feed' or 'post'
let currentPostId = null;
let activeCategory = 'all';
let cachedPosts = [];

// DOM selectors
const viewFeed = document.getElementById('view-feed');
const viewPost = document.getElementById('view-post');
const writePostBtn = document.getElementById('write-post-btn');
const userProfile = document.getElementById('user-profile');
const usernameDisplay = document.getElementById('username-display');
const loginTriggerBtn = document.getElementById('login-trigger-btn');
const authModal = document.getElementById('auth-modal');
const loginForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');
const authMessage = document.getElementById('auth-message');
const writeModal = document.getElementById('write-modal');
const writeForm = document.getElementById('write-form');

document.addEventListener('DOMContentLoaded', () => {
    checkSession();
    setupEventListeners();
});

function setupEventListeners() {
    // Cross-tab real-time sync listener
    window.addEventListener('storage', (e) => {
        if (e.key === DB_KEYS.SYNC_KEY) {
            console.log('Real-time sync triggered via Storage Event!');
            syncStateRealtime();
        }
    });
}

function checkSession() {
    const user = MockBlogApiService.getCurrentUser();
    updateHeader(user);
    syncStateRealtime();
}

function updateHeader(user) {
    if (user) {
        writePostBtn.classList.remove('hide');
        userProfile.classList.remove('hide');
        usernameDisplay.textContent = `👤 ${user.username}`;
        loginTriggerBtn.classList.add('hide');
    } else {
        writePostBtn.classList.add('hide');
        userProfile.classList.add('hide');
        loginTriggerBtn.classList.remove('hide');
    }
}

// Sync values from DB and update DOM
async function syncStateRealtime() {
    try {
        cachedPosts = await MockBlogApiService.getPosts();
        
        if (activeView === 'feed') {
            renderFeed();
        } else if (activeView === 'post' && currentPostId) {
            // Hot update post details & comments
            loadFullPost(currentPostId);
        }
    } catch (err) {
        console.error('Real-time sync failed:', err);
    }
}

// Router navigations
function navigateToFeed() {
    activeView = 'feed';
    currentPostId = null;
    viewPost.classList.add('hide');
    viewFeed.classList.remove('hide');
    renderFeed();
}

async function navigateToPost(postId) {
    activeView = 'post';
    currentPostId = postId;
    viewFeed.classList.add('hide');
    viewPost.classList.remove('hide');
    await loadFullPost(postId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 4. AUTHENTICATION HANDLERS
function openAuthModal(show) {
    if (show) {
        authModal.classList.remove('hide');
        toggleAuthMode(false);
    } else {
        authModal.classList.add('hide');
    }
}

function toggleAuthMode(showSignup) {
    authMessage.className = 'message-banner';
    if (showSignup) {
        loginForm.classList.add('hide');
        signupForm.classList.remove('hide');
    } else {
        signupForm.classList.add('hide');
        loginForm.classList.remove('hide');
    }
}

function showAuthMessage(text, isError = true) {
    authMessage.textContent = text;
    authMessage.className = `message-banner ${isError ? 'error' : 'success'}`;
}

async function handleLogin() {
    const userInp = document.getElementById('login-username').value.trim();
    const passInp = document.getElementById('login-password').value;

    try {
        const response = await MockBlogApiService.login(userInp, passInp);
        showAuthMessage('Logged in successfully!', false);
        updateHeader(response.user);
        setTimeout(() => {
            openAuthModal(false);
            loginForm.reset();
            syncStateRealtime();
        }, 500);
    } catch (err) {
        showAuthMessage(err.message, true);
    }
}

async function handleSignup() {
    const userInp = document.getElementById('signup-username').value.trim();
    const passInp = document.getElementById('signup-password').value;

    if (userInp.length < 3) {
        showAuthMessage('Username must be 3+ characters.', true);
        return;
    }
    if (passInp.length < 5) {
        showAuthMessage('Password must be 5+ characters.', true);
        return;
    }

    try {
        await MockBlogApiService.register(userInp, passInp);
        showAuthMessage('Account registered! Logging in...', false);
        const response = await MockBlogApiService.login(userInp, passInp);
        updateHeader(response.user);
        setTimeout(() => {
            openAuthModal(false);
            signupForm.reset();
            syncStateRealtime();
        }, 700);
    } catch (err) {
        showAuthMessage(err.message, true);
    }
}

async function handleLogout() {
    await MockBlogApiService.logout();
    updateHeader(null);
    navigateToFeed();
    syncStateRealtime();
}

// 5. BLOG FEED RENDERING
function filterCategory(category, element) {
    activeCategory = category;
    document.querySelectorAll('.category-filters .filter-tag').forEach(tag => {
        tag.classList.remove('active');
    });
    element.classList.add('active');
    renderFeed();
}

async function renderFeed() {
    const searchVal = document.getElementById('feed-search').value.toLowerCase();
    const container = document.getElementById('posts-container');
    container.innerHTML = '';

    const filtered = cachedPosts.filter(p => {
        const matchesCategory = activeCategory === 'all' || p.category === activeCategory;
        const matchesSearch = p.title.toLowerCase().includes(searchVal) || p.excerpt.toLowerCase().includes(searchVal);
        return matchesCategory && matchesSearch;
    });

    if (filtered.length === 0) {
        container.innerHTML = `<div class="no-posts-card">No blog articles found.</div>`;
        return;
    }

    // Get all comments to show count indicators
    const allComments = JSON.parse(localStorage.getItem(DB_KEYS.COMMENTS)) || [];

    filtered.forEach(post => {
        const postComments = allComments.filter(c => c.postId === post.id);
        const readTime = Math.max(1, Math.round(post.content.split(' ').length / 200));

        const card = document.createElement('div');
        card.className = 'post-card';
        card.onclick = () => navigateToPost(post.id);
        card.innerHTML = `
            <div class="post-card-category">${post.category}</div>
            <h3>${escapeHTML(post.title)}</h3>
            <p>${escapeHTML(post.excerpt)}</p>
            <div class="post-card-footer">
                <span class="post-card-author">By ${escapeHTML(post.username)}</span>
                <span>💬 ${postComments.length} | ⏱️ ${readTime} min</span>
            </div>
        `;
        container.appendChild(card);
    });
}

// 6. SINGLE POST & COMMENTS THREAD
async function loadFullPost(postId) {
    const post = await MockBlogApiService.getPostById(postId);
    if (!post) {
        navigateToFeed();
        return;
    }

    // Fill post info
    document.getElementById('post-detail-category').textContent = post.category;
    document.getElementById('post-detail-title').textContent = post.title;
    document.getElementById('post-detail-author').textContent = post.username;
    document.getElementById('post-avatar').textContent = post.username.charAt(0).toUpperCase();
    document.getElementById('post-detail-date').textContent = new Date(post.createdAt).toLocaleDateString(undefined, {
        year: 'numeric', month: 'long', day: 'numeric'
    });
    document.getElementById('post-detail-content').innerHTML = post.content;

    // Check post author permissions
    const currentUser = MockBlogApiService.getCurrentUser();
    const authorControls = document.getElementById('post-author-controls');
    if (currentUser && currentUser.userId === post.userId) {
        authorControls.classList.remove('hide');
    } else {
        authorControls.classList.add('hide');
    }

    // Render Comments
    await renderCommentsSection(postId);
}

async function renderCommentsSection(postId) {
    const countDisplay = document.getElementById('comments-count');
    const formContainer = document.getElementById('comment-form-container');
    const listContainer = document.getElementById('comments-container');

    const comments = await MockBlogApiService.getComments(postId);
    countDisplay.textContent = comments.length;

    // Render Comment Input Form
    const user = MockBlogApiService.getCurrentUser();
    if (user) {
        formContainer.innerHTML = `
            <div class="comment-input-box">
                <textarea id="comment-text" rows="3" placeholder="Join the discussion, write a comment..."></textarea>
                <button onclick="submitComment()" class="btn primary sm">Post Comment</button>
            </div>
        `;
    } else {
        formContainer.innerHTML = `
            <div class="comment-prompt-card">
                Join the discussion. <span onclick="openAuthModal(true)">Sign in</span> to post a comment.
            </div>
        `;
    }

    // Render Comments List
    listContainer.innerHTML = '';
    if (comments.length === 0) {
        listContainer.innerHTML = `<p style="color: var(--text-muted); font-size: 0.95rem; text-align: center;">No comments yet. Be the first to share your thoughts!</p>`;
        return;
    }

    // Sort comments chronologically
    comments.sort((a,b) => new Date(a.createdAt) - new Date(b.createdAt));

    const post = cachedPosts.find(p => p.id === postId);

    comments.forEach(comment => {
        const isCommentOwner = user && user.userId === comment.userId;
        const isPostAuthor = post && user && user.userId === post.userId;
        
        let deleteBtn = '';
        if (isCommentOwner || isPostAuthor) {
            deleteBtn = `<button class="delete-comment-btn" onclick="handleDeleteComment('${comment.id}')">🗑️ Delete</button>`;
        }

        const card = document.createElement('div');
        card.className = 'comment-card';
        card.innerHTML = `
            <div class="comment-header">
                <div class="comment-user-info">
                    <span class="comment-avatar">${comment.username.charAt(0).toUpperCase()}</span>
                    <div>
                        <span class="comment-username">${escapeHTML(comment.username)}</span>
                        <span class="comment-date">${formatRelativeTime(comment.createdAt)}</span>
                    </div>
                </div>
                ${deleteBtn}
            </div>
            <div class="comment-body">${escapeHTML(comment.text)}</div>
        `;
        listContainer.appendChild(card);
    });
}

async function submitComment() {
    const textInp = document.getElementById('comment-text');
    if (!textInp) return;

    const text = textInp.value.trim();
    if (!text) return;

    try {
        await MockBlogApiService.addComment(currentPostId, text);
        textInp.value = '';
        await syncStateRealtime();
    } catch (err) {
        alert(err.message);
    }
}

async function handleDeleteComment(commentId) {
    if (!confirm('Delete this comment?')) return;
    try {
        await MockBlogApiService.deleteComment(commentId);
        await syncStateRealtime();
    } catch (err) {
        alert(err.message);
    }
}

// 7. WRITE / EDIT POST HANDLERS
function openWriteModal(show, editMode = false) {
    if (show) {
        writeModal.classList.remove('hide');
        document.getElementById('write-modal-title').textContent = editMode ? 'Edit Article' : 'Write New Article';
        if (!editMode) {
            writeForm.reset();
            document.getElementById('edit-post-id').value = '';
        }
    } else {
        writeModal.classList.add('hide');
    }
}

async function handlePostSubmit() {
    const id = document.getElementById('edit-post-id').value;
    const title = document.getElementById('post-title').value.trim();
    const excerpt = document.getElementById('post-excerpt').value.trim();
    const category = document.getElementById('post-category').value;
    const contentText = document.getElementById('post-content').value.trim();

    // Wrap plain text lines in paragraph tags if not HTML
    let content = contentText;
    if (!contentText.startsWith('<p>')) {
        content = contentText.split('\n\n').map(p => `<p>${escapeHTML(p)}</p>`).join('');
    }

    const postData = { title, excerpt, category, content };

    try {
        if (id) {
            await MockBlogApiService.updatePost(id, postData);
        } else {
            await MockBlogApiService.createPost(postData);
        }
        openWriteModal(false);
        await syncStateRealtime();
    } catch (err) {
        alert(err.message);
    }
}

function editCurrentPost() {
    const post = cachedPosts.find(p => p.id === currentPostId);
    if (!post) return;

    document.getElementById('edit-post-id').value = post.id;
    document.getElementById('post-title').value = post.title;
    document.getElementById('post-excerpt').value = post.excerpt;
    document.getElementById('post-category').value = post.category;
    
    // Convert paragraph tags back to double newlines for editing
    let rawContent = post.content;
    rawContent = rawContent.replace(/<\/p><p>/g, '\n\n').replace(/<p>/g, '').replace(/<\/p>/g, '');
    document.getElementById('post-content').value = rawContent;

    openWriteModal(true, true);
}

async function deleteCurrentPost() {
    if (!confirm('Are you sure you want to delete this blog post? All comments will be removed permanently.')) return;
    try {
        await MockBlogApiService.deletePost(currentPostId);
        navigateToFeed();
    } catch (err) {
        alert(err.message);
    }
}

// 8. UTILITIES
function formatRelativeTime(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffSec = Math.round(diffMs / 1000);
    const diffMin = Math.round(diffSec / 60);
    const diffHr = Math.round(diffMin / 60);
    const diffDays = Math.round(diffHr / 24);

    if (diffSec < 45) return 'Just Now';
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHr < 24) return `${diffHr}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return date.toLocaleDateString();
}

function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}
