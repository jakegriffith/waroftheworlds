function toggleCard(element) {
    if (window.matchMedia("(pointer: coarse)").matches || window.innerWidth <= 480) {
        element.classList.toggle('expanded');
    }
}

function triggerSeeLess(event, handle) {
    if (event) event.stopPropagation();
    
    // UI Feedback (if clicked from button)
    if (event && event.target) {
        const btn = event.target.closest('button');
        if (btn) {
            btn.innerHTML = 'Seeing less like this';
            btn.style.color = 'var(--accent)';
        }
    }

    // If called from overlay (no event), we assume it applies to future posts generally
    // OR specifically targets ProfPierson content.
    
    // Logic: Find all posts. If they match handle, dim them.
    // In original logic, it was "posts AFTER this one".
    // But since we are at Post 10 (or later), we can just scan all posts currently in DOM 
    // and if they come after Post 10 (or whatever trigger point), dim them.
    // Actually, simply dimming ALL posts by that handle that appear *after* the current point is fine.
    
    // Current approach: Just iterate all existing posts.
    // Ideally we want to prevent future posts too, but the feed rendering logic doesn't check for this "dimmed" state.
    // The prompt says: "If they tap 'See less': run the existing triggerSeeLess logic for ProfPierson's handle"
    // The existing logic dimmed existing cards.
    
    const allPosts = document.querySelectorAll('.post-card');
    // We can just dim ALL posts by this handle that are currently visible, 
    // except maybe the one we just read (Post 10)?
    // The original logic was: "foundCurrent = true... if (foundCurrent && card !== currentCard)..."
    // If called from overlay, "currentCard" is effectively Post 10.
    
    let startDimming = false;
    // We know this interaction happens after Post 10.
    const triggerPostId = 'post-10';
    
    allPosts.forEach(card => {
        if (card.id === triggerPostId) {
            startDimming = true;
        }
        
        if (startDimming && card.id !== triggerPostId) {
            if (card.innerHTML.includes(handle)) {
                card.classList.add('dimmed');
            }
        }
    });
    
    // Also explicitly bury post 24 if it exists
    const post24 = document.getElementById('post-24');
    if (post24) {
        post24.classList.add('dimmed');
        post24.style.opacity = '0.3';
        post24.style.transform = 'scale(0.95)';
    }

    // If called directly, we might not want to call resumeFeed() here if the caller handles it.
    // But keeping it for backward compatibility if used elsewhere.
    if (typeof isPaused !== 'undefined' && isPaused && event) {
        resumeFeed();
    }
}

function triggerShare(event) {
    if (event) event.stopPropagation();
    
    // UI Feedback
    if (event && event.target) {
        const btn = event.target.closest('button');
        if (btn) {
            btn.style.color = 'var(--accent)';
            btn.style.fill = 'var(--accent)';
        }
    }
    
    // Special logic for Post 12
    // If called from overlay, we assume it's for Post 12 context
    if (!event || (event.target && event.target.closest('#post-12'))) {
        userShared = true;
        
        // Find post 12 share button and style it if we didn't click it
        if (!event) {
            const post12 = document.getElementById('post-12');
            if (post12) {
                const shareBtn = post12.querySelector('.share-trigger') || post12.querySelector('button[aria-label="Share"]');
                if (shareBtn) {
                    shareBtn.style.color = 'var(--accent)';
                    shareBtn.style.fill = 'var(--accent)';
                }
            }
        }
    }
    
    if (typeof isPaused !== 'undefined' && isPaused && event) {
        resumeFeed();
    }
}
