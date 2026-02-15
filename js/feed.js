var currentPostIndex = 0;
var isPaused = false;
var pauseTimeout;
var userShared = false;
var userClickedSeeLess = false;
var lastPostTime = 0;

function startExperience() {
    const titleCard = document.getElementById('title-card');
    const mainFrame = document.getElementById('main-frame');
    
    // Fade out title card
    titleCard.style.opacity = '0';
    
    // Allow pointer events to pass through after fade
    setTimeout(() => {
        titleCard.style.display = 'none';
        // Fade in phone frame
        mainFrame.style.opacity = '1';
        // Start the feed sequence
        startFeedSequence();
    }, 1000);
}

function startFeedSequence() {
    const feed = document.querySelector('.feed');
    
    // Initial delay before first post
    setTimeout(() => {
        processNextPost();
    }, 2000);

    // Add scroll listener
    feed.addEventListener('scroll', () => {
        checkQueue();
    });
    
    // Also check periodically in case conditions are met without scroll (e.g. small screen, or sitting at bottom)
    setInterval(() => {
        checkQueue();
    }, 250);
}

function checkQueue() {
    if (isPaused) return;

    const feed = document.querySelector('.feed');
    const isAtBottom = (feed.scrollTop + feed.clientHeight) >= (feed.scrollHeight - 30);
    
    // Check if next post is an ad - if so, we can process it regardless of scroll
    const nextPost = feedPosts[currentPostIndex];
    const nextIsAd = nextPost && nextPost.isAd;

    if (isAtBottom || nextIsAd) {
        processNextPost();
    }
}

function processNextPost() {
    // If we've reached the end
    if (currentPostIndex >= feedPosts.length) {
        return;
    }

    const currentPost = feedPosts[currentPostIndex];
    const now = Date.now();
    const timeSinceLastPost = now - lastPostTime;

    if (currentPostIndex > 0 && timeSinceLastPost < getMinDelayForPreviousPost()) {
        return;
    }
    
    // Special branching logic for User Shared
    if (currentPost.id === 21 && !userShared) {
        currentPostIndex++;
        // Recursively call to try the next post immediately
        processNextPost(); 
        return;
    }

    // Reveal the post
    revealPost(currentPost);
}

function getMinDelayForPreviousPost() {
    if (currentPostIndex === 0) return 0;
    
    // We need to look back to find the last shown post.
    let prevIndex = currentPostIndex - 1;
    while (prevIndex >= 0) {
        // If it was post 21 and we didn't share, we skipped it.
        if (feedPosts[prevIndex].id === 21 && !userShared) {
            prevIndex--;
            continue;
        }
        return feedPosts[prevIndex].minDelay;
    }
    return 0;
}

function revealPost(post) {
    // Update state
    lastPostTime = Date.now();
    currentPostIndex++;

    if (!post.isSilentCard && !post.isUserRepost && !post.isAd) {
        showNotification(post);
        setTimeout(() => {
            addPostToFeed(post);
            postRevealLogic(post);
        }, 500);
    } else {
        addPostToFeed(post);
        postRevealLogic(post);
    }
}

function postRevealLogic(post) {
    // Handle pauses
    if (post.pauseAfter) {
        handlePause(post.id);
    }
    
    // Check for end of experience
    if (post.id === 28) {
        setTimeout(() => {
            startClosingSequence();
        }, 5000);
    }
}

function handlePause(postId) {
    isPaused = true;
    
    // Wait 1 second then show overlay
    setTimeout(() => {
        if (postId === 10) {
            showInteractionOverlay('profPierson');
        } else if (postId === 12) {
            showInteractionOverlay('repost');
        }
    }, 1000);
}

function showInteractionOverlay(type) {
    const overlay = document.getElementById('interaction-overlay');
    overlay.innerHTML = ''; // Clear content
    overlay.classList.remove('hidden');
    
    // Force reflow
    void overlay.offsetWidth;
    
    overlay.classList.add('active');
    
    if (type === 'profPierson') {
        overlay.innerHTML = `
            <div class="overlay-content">
                <div class="overlay-icon">
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"></path></svg>
                </div>
                <div class="overlay-text">You're seeing a lot of posts from @ProfPierson. Show less from this account?</div>
            </div>
            <div class="overlay-actions">
                <button class="overlay-btn secondary" id="overlay-dismiss">Not now</button>
                <button class="overlay-btn primary" id="overlay-action">See less</button>
            </div>
        `;
        
        document.getElementById('overlay-action').onclick = () => {
            userClickedSeeLess = true; // Track user choice
            triggerSeeLess(null, '@ProfPierson');
            dismissOverlay();
        };
        
    } else if (type === 'repost') {
        overlay.innerHTML = `
            <div class="overlay-content">
                <div class="overlay-icon">
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M4.5 3.88l4.432 4.14-1.364 1.46L5.5 7.55V16c0 1.1.896 2 2 2H13v2H7.5c-2.209 0-4-1.79-4-4V7.55L1.432 9.48.068 8.02 4.5 3.88zM16.5 6H11V4h5.5c2.209 0 4 1.79 4 4v8.45l2.068-1.93 1.364 1.46-4.432 4.14-4.432-4.14 1.364-1.46 2.068 1.93V8c0-1.1-.896-2-2-2z"></path></svg>
                </div>
                <div class="overlay-text">This post is getting a lot of attention. Share it with your followers?</div>
            </div>
            <div class="overlay-actions">
                <button class="overlay-btn secondary" id="overlay-dismiss">Skip</button>
                <button class="overlay-btn primary" id="overlay-action">Repost</button>
            </div>
        `;
        
        document.getElementById('overlay-action').onclick = () => {
            triggerShare(null); // triggerShare sets userShared = true internally
            dismissOverlay();
        };
    }
    
    document.getElementById('overlay-dismiss').onclick = () => {
        dismissOverlay();
    };
    
    // Auto dismiss after 8 seconds
    pauseTimeout = setTimeout(() => {
        dismissOverlay();
    }, 8000);
}

function dismissOverlay() {
    const overlay = document.getElementById('interaction-overlay');
    overlay.classList.remove('active');
    
    // Wait for transition then hide
    setTimeout(() => {
        overlay.classList.add('hidden');
        resumeFeed();
    }, 400); // Match CSS transition duration
}

function resumeFeed() {
    if (!isPaused) return;
    isPaused = false;
    
    clearTimeout(pauseTimeout); 
    
    // Trigger queue check immediately
    checkQueue();
}

function showNotification(post) {
    const banner = document.getElementById('notification-banner');
    const userEl = document.getElementById('notif-user');
    const textEl = document.getElementById('notif-text');
    const avatarEl = document.getElementById('notif-avatar');

    // Generate color for avatar
    let hash = 0;
    for (let i = 0; i < post.username.length; i++) {
        hash = post.username.charCodeAt(i) + ((hash << 5) - hash);
    }
    const c = (hash & 0x00FFFFFF).toString(16).toUpperCase();
    const color = '#' + '00000'.substring(0, 6 - c.length) + c;

    avatarEl.style.backgroundColor = color;
    userEl.textContent = post.username;
    textEl.textContent = post.body;

    banner.classList.add('visible');

    // Hide after 2 seconds
    setTimeout(() => {
        banner.classList.remove('visible');
    }, 2500);
}

function addPostToFeed(post) {
    const feedContainer = document.querySelector('.feed');
    
    const article = document.createElement('article');
    article.className = 'post-card';
    article.id = `post-${post.id}`;
    article.onclick = function() { toggleCard(this) };

    // Apply specific source styling classes
    if (post.username === "BreakingGroversmill") article.classList.add('source-grovers');
    if (post.username === "ProfPierson") article.classList.add('source-pierson');
    if (post.id === 18) article.classList.add('ghost-card');

    if (post.isAd) {
        article.classList.add('post-ad');
        article.style.pointerEvents = 'none';
        article.innerHTML = `
            <div style="font-size: 0.7rem; color: var(--text-secondary); padding: 0 0 4px 52px;">Promoted</div>
            <div class="post-header">
                <div class="avatar" style="background-color: #fff; border-radius: 8px;"></div>
                <div class="user-info">
                    <div class="name-row">
                        <span class="display-name">${post.username}</span>
                        <span style="color: #1f6feb; margin-left: 4px;">✓</span>
                        <span class="handle">${post.handle}</span>
                    </div>
                    <div class="follower-count">${post.followers}</div>
                </div>
            </div>
            <div class="post-content">${post.body}</div>
        `;
    } else if (post.isSilentCard) {
        article.style.backgroundColor = '#111';
        article.style.color = '#444';
        article.style.pointerEvents = 'none';
        article.innerHTML = `
            <div class="post-header" style="opacity: 0.5;">
                <div class="avatar" style="filter: grayscale(100%);"></div>
                <div class="user-info">
                    <div class="name-row">
                        <span class="display-name" style="color: #666;">${post.username}</span>
                        <span class="handle" style="color: #444;">${post.handle}</span>
                        <span class="timestamp">${post.timestamp}</span>
                    </div>
                </div>
            </div>
            <div class="post-content" style="color: #666; font-style: italic;">
                ${post.body}
            </div>
        `;
    } else if (post.isUserRepost) {
        article.classList.add('user-repost');
        article.innerHTML = `
             <div style="padding: 10px; color: var(--text-secondary); font-size: 0.9rem;">
                <span style="color: var(--accent);">You reposted this at 9:12 PM.</span> It has now been shared 203,000 times.
            </div>
        `;
    } else {
        // Avatar color generation
        let hash = 0;
        for (let i = 0; i < post.username.length; i++) {
            hash = post.username.charCodeAt(i) + ((hash << 5) - hash);
        }
        const c = (hash & 0x00FFFFFF).toString(16).toUpperCase();
        const color = '#' + '00000'.substring(0, 6 - c.length) + c;

        let verificationBadge = post.verified ? '<span style="color: #1f6feb; margin-left: 4px;">✓</span>' : '';

        let communityNoteHTML = '';
        if (post.hasCommunityNote) {
            communityNoteHTML = `
                <div style="margin-left: 52px; margin-top: 12px; padding: 10px; background-color: rgba(255, 200, 0, 0.1); border: 1px solid rgba(255, 200, 0, 0.3); border-radius: 8px; font-size: 0.85rem; color: #e6edf3;">
                    <div style="display: flex; gap: 8px; font-weight: 600; color: #ffc800; margin-bottom: 4px;">
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"></path></svg>
                        Community Note
                    </div>
                    ${post.communityNote}
                </div>
            `;
        }

        let seeLessButton = '';
        if (post.hasSeeLesstrigger) {
             seeLessButton = `
                <div style="margin-left: 52px; margin-top: 8px;">
                    <button onclick="triggerSeeLess(event, '${post.handle}')" style="background:none; border:none; color: var(--text-secondary); font-size: 0.8rem; cursor: pointer; display: flex; align-items: center; gap: 4px;">
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm4.59-12.42L10 14.17l-2.59-2.58L6 13l4 4 8-8z"></path></svg>
                        See less like this
                    </button>
                </div>
             `;
        }

        let shareButtonClass = post.hasShareTrigger ? 'action-btn share-trigger' : 'action-btn';
        let shareButtonAttr = post.hasShareTrigger ? 'onclick="triggerShare(event)"' : '';

        // Calculate engagement
        let engagementClass = '';
        const totalEngagement = parseEngagement(post.replyCount) + parseEngagement(post.repostCount) + parseEngagement(post.likeCount);
        if (totalEngagement > 10000) {
            engagementClass = 'high-engagement';
        }

        // Determine body content (Text or Image)
        let bodyContent = post.body;
        if (post.hasImage) {
            bodyContent = `<img src="${post.imageFile}" style="width: 100%; border-radius: 4px; display: block;" alt="">`;
        }

        article.innerHTML = `
            <div class="post-header">
                <div class="avatar" style="background-color: ${color};"></div>
                <div class="user-info">
                    <div class="name-row">
                        <span class="display-name">${post.username}</span>
                        ${verificationBadge}
                        <span class="handle">${post.handle}</span>
                        <span class="timestamp">${post.timestamp}</span>
                    </div>
                    <div class="follower-count">${post.followers}</div>
                </div>
            </div>
            
            <div class="post-content">
                ${bodyContent}
            </div>

            <div class="post-actions ${engagementClass}">
                <button class="action-btn" aria-label="Reply">
                    <svg viewBox="0 0 24 24"><path d="M1.751 10c0-4.42 3.584-8 8.005-8h4.366c4.49 0 8.129 3.64 8.129 8.13 0 2.96-1.607 5.68-4.196 7.11l-8.054 4.46v-3.69h-.067c-4.49.1-8.183-3.51-8.183-8.01zm8.005-6c-3.317 0-6.005 2.69-6.005 6 0 3.37 2.77 6.08 6.138 6.01l.351-.01h1.761v2.3l5.087-2.81c1.951-1.08 3.163-3.13 3.163-5.36 0-3.39-2.744-6.13-6.129-6.13H9.756z"></path></svg>
                    <span>${post.replyCount}</span>
                </button>
                <button class="action-btn" aria-label="Repost">
                    <svg viewBox="0 0 24 24"><path d="M4.5 3.88l4.432 4.14-1.364 1.46L5.5 7.55V16c0 1.1.896 2 2 2H13v2H7.5c-2.209 0-4-1.79-4-4V7.55L1.432 9.48.068 8.02 4.5 3.88zM16.5 6H11V4h5.5c2.209 0 4 1.79 4 4v8.45l2.068-1.93 1.364 1.46-4.432 4.14-4.432-4.14 1.364-1.46 2.068 1.93V8c0-1.1-.896-2-2-2z"></path></svg>
                    <span>${post.repostCount}</span>
                </button>
                <button class="action-btn" aria-label="Like">
                    <svg viewBox="0 0 24 24"><path d="M16.697 5.5c-1.222-.06-2.679.51-3.89 2.16l-.805 1.09-.806-1.09C9.984 6.01 8.526 5.44 7.304 5.5c-1.243.07-2.349.78-2.91 1.91-.552 1.12-.633 2.78.479 4.82 1.074 1.97 3.257 4.27 7.129 6.61 3.87-2.34 6.052-4.64 7.126-6.61 1.111-2.04 1.03-3.7.477-4.82-.561-1.13-1.666-1.84-2.908-1.91zm4.187 7.69c-1.351 2.48-4.001 5.12-8.379 7.67l-.503.3-.504-.3c-4.379-2.55-7.029-5.19-8.382-7.67-1.36-2.5-1.41-4.86-.514-6.67.887-1.79 2.647-2.91 4.601-3.01 1.651-.09 3.368.56 4.798 2.01 1.429-1.45 3.146-2.1 4.796-2.01 1.954.1 3.714 1.22 4.605 3.01.894 1.81.846 4.17-.514 6.67z"></path></svg>
                    <span>${post.likeCount}</span>
                </button>
                <button class="${shareButtonClass}" aria-label="Share" ${shareButtonAttr}>
                    <svg viewBox="0 0 24 24"><path d="M12 2.59l5.7 5.7-1.41 1.42L13 6.41V16h-2V6.41l-3.3 3.3-1.41-1.42L12 2.59zM21 15l-.02 3.51c0 1.38-1.12 2.49-2.5 2.49H5.5C4.11 21 3 19.88 3 18.5V15h2v3.5c0 .28.22.5.5.5h12.98c.28 0 .5-.22.5-.5L19 15h2z"></path></svg>
                </button>
            </div>

            ${seeLessButton}
            ${communityNoteHTML}

            <div class="source-info-panel">
                <div class="source-info-header">Source Info</div>
                ${post.sourceInfo}
            </div>
        `;
    }

    feedContainer.appendChild(article);
    
    if (post.handle === '@ProfPierson' && userClickedSeeLess && post.id > 10) {
        article.classList.add('dimmed');
    }

    // Auto scroll to bottom only for the first post
    if (post.id === 1) {
        feedContainer.scrollTop = feedContainer.scrollHeight;
    }

    // Update status bar time, but freeze for post 18
    if (post.timestamp && post.id !== 18) {
        const timeEl = document.querySelector('.status-bar .time');
        if (timeEl) {
            timeEl.textContent = post.timestamp;
        }
    }
}

function parseEngagement(str) {
    if (!str) return 0;
    str = str.toString().toLowerCase().replace(/,/g, '');
    if (str.includes('k')) {
        return parseFloat(str) * 1000;
    }
    return parseInt(str) || 0;
}

function startClosingSequence() {
     const mainFrame = document.getElementById('main-frame');
     const closingCard = document.getElementById('closing-card');
     
     // Fade out phone frame
     mainFrame.style.transition = 'opacity 1.5s ease';
     mainFrame.style.opacity = '0';
     
     setTimeout(() => {
         closingCard.style.pointerEvents = 'auto';
         closingCard.style.display = 'flex'; // Ensure it's flex so content centers
         closingCard.style.opacity = '1';
         closingCard.innerHTML = ''; // Clear previous static content
         
         // Create dynamic lines
         createClosingLine("This post was shared 203,000 times before a correction was added.", 500, 'primary');
         
         let personalizedText = "";
         if (userShared && userClickedSeeLess) {
             personalizedText = "You shared it. And you asked the algorithm to show you less of the only person who was right.";
         } else if (userShared && !userClickedSeeLess) {
             personalizedText = "You shared it.";
         } else if (!userShared && userClickedSeeLess) {
             personalizedText = "You didn't share it. But you did ask the algorithm to show you less of the only person who was right.";
         } else {
             personalizedText = "You didn't share it. Not everyone will make that choice.";
         }
         
         createClosingLine(personalizedText, 4000, 'primary');
         
         createClosingLine("War of the Worlds — October 30, 1938 — Orson Welles and the Mercury Theatre on the Air", 8000, 'secondary');
         
         createClosingLine("Murmur — an interactive experience about misinformation", 10000, 'small');

     }, 1500);
}

function createClosingLine(text, delay, type) {
    const closingCard = document.getElementById('closing-card');
    const div = document.createElement('div');
    div.textContent = text;
    div.className = `closing-line closing-line-${type}`;
    div.style.opacity = '0';
    div.style.transform = 'translateY(10px)';
    div.style.transition = 'opacity 1.5s ease, transform 1.5s ease';
    
    closingCard.appendChild(div);
    
    setTimeout(() => {
        div.style.opacity = '1';
        div.style.transform = 'translateY(0)';
        div.classList.add('visible');
    }, delay);
}
