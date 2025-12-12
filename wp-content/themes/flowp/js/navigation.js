/**
 * File navigation.js.
 *
 * Handles toggling the navigation menu for small screens and enables TAB key
 * navigation support for dropdown menus.
 */
( function() {
    const siteNavigation = document.getElementById( 'site-navigation' );

    // Return early if the navigation doesn't exist.
    if ( ! siteNavigation ) {
        return;
    }

    const button = siteNavigation.getElementsByTagName( 'button' )[ 0 ];

    // Return early if the button doesn't exist.
    if ( 'undefined' === typeof button ) {
        return;
    }

    const menu = siteNavigation.getElementsByTagName( 'ul' )[ 0 ];

    // Hide menu toggle button if menu is empty and return early.
    if ( 'undefined' === typeof menu ) {
        button.style.display = 'none';
        return;
    }

    if ( ! menu.classList.contains( 'nav-menu' ) ) {
        menu.classList.add( 'nav-menu' );
    }

    // Get all menu items with submenus
    const itemsWithChildren = siteNavigation.querySelectorAll('.menu-item-has-children');

    itemsWithChildren.forEach(item => {
        const link = item.querySelector('a');
        const submenu = item.querySelector('.sub-menu');
        
        if (link && submenu) {
            // Add ARIA attributes
            link.setAttribute('aria-expanded', 'false');
            link.setAttribute('aria-haspopup', 'true');

            // Handle keyboard navigation
            link.addEventListener('keydown', function(e) {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleSubmenu(item, true);
                }
                
                // Add arrow key navigation
                if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    const firstLink = submenu.querySelector('a');
                    if (firstLink) {
                        toggleSubmenu(item, true);
                        firstLink.focus();
                    }
                }
            });

            // Handle focus
            link.addEventListener('focus', function() {
                // Find all parent menu items
                let parentItems = [];
                let parent = item.parentElement.closest('.menu-item-has-children');
                while (parent) {
                    parentItems.push(parent);
                    parent = parent.parentElement.closest('.menu-item-has-children');
                }

                // Close only sibling submenus, not parent submenus
                itemsWithChildren.forEach(other => {
                    if (other !== item && !parentItems.includes(other)) {
                        // Check if the other item is not a parent or child of current item
                        if (!item.contains(other) && !other.contains(item)) {
                            toggleSubmenu(other, false);
                        }
                    }
                });
                toggleSubmenu(item, true);
            });

            // Handle click
            link.addEventListener('click', function(e) {
                if (e.target.classList.contains('open-sub-menu')) {
                    e.preventDefault();
                    toggleSubmenu(item);
                }
            });

            // Handle blur
            link.addEventListener('blur', function(e) {
                // Use setTimeout to check where focus went
                setTimeout(() => {
                    // If focus moved outside this submenu and its children
                    if (!item.contains(document.activeElement)) {
                        // Only close if focus didn't go to a parent menu item
                        let parent = item.parentElement.closest('.menu-item-has-children');
                        if (!parent || !parent.contains(document.activeElement)) {
                            toggleSubmenu(item, false);
                        }
                    }
                }, 0);
            });
        }
    });

    function toggleSubmenu(item, show = undefined) {
        const link = item.querySelector('a');
        const submenu = item.querySelector('.sub-menu');
        
        if (!submenu) return;

        const isExpanded = show !== undefined ? show : 
                          submenu.style.opacity !== '1';

        if (isExpanded) {
            submenu.style.opacity = '1';
            submenu.style.pointerEvents = 'auto';
            link.setAttribute('aria-expanded', 'true');
            
            // Position submenu properly
            if (item.parentElement.classList.contains('sub-menu')) {
                // This is a nested submenu
                submenu.style.transform = 'translateX(0) translateY(0)';
            } else {
                // This is a top-level submenu
                submenu.style.transform = 'translateX(-50%) translateY(0)';
            }
        } else {
            submenu.style.opacity = '0';
            submenu.style.pointerEvents = 'none';
            link.setAttribute('aria-expanded', 'false');
            
            // Reset submenu position
            if (item.parentElement.classList.contains('sub-menu')) {
                // This is a nested submenu
                submenu.style.transform = 'translateX(0) translateY(15px)';
            } else {
                // This is a top-level submenu
                submenu.style.transform = 'translateX(-50%) translateY(15px)';
            }
        }
    }

    // Handle clicks outside menu to close submenus
    document.addEventListener('click', function(e) {
        if (!siteNavigation.contains(e.target)) {
            itemsWithChildren.forEach(item => {
                toggleSubmenu(item, false);
            });
        }
    });

    // Handle escape key to close submenus
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            // Find the deepest open submenu and close only that one
            const openMenus = Array.from(itemsWithChildren).filter(item => 
                item.querySelector('a').getAttribute('aria-expanded') === 'true'
            );
            
            if (openMenus.length > 0) {
                // Get the deepest nested menu
                const deepestMenu = openMenus.reduce((deepest, current) => {
                    const currentDepth = getMenuDepth(current);
                    const deepestDepth = getMenuDepth(deepest);
                    return currentDepth > deepestDepth ? current : deepest;
                });
                
                toggleSubmenu(deepestMenu, false);
                // Focus the parent menu item
                deepestMenu.querySelector('a').focus();
                e.preventDefault();
            }
        }
    });

    // Helper function to get menu nesting depth
    function getMenuDepth(menuItem) {
        let depth = 0;
        let parent = menuItem.parentElement;
        while (parent) {
            if (parent.classList.contains('sub-menu')) {
                depth++;
            }
            parent = parent.parentElement;
        }
        return depth;
    }

    // ===========================
    // ENHANCED MOBILE MENU CODE - FIXED
    // ===========================
    const mobileToggle = document.getElementById('menu-toggle');
    const mobileMenu = document.querySelector('.flowp-side-menu');
    const closeButtons = document.querySelectorAll('.flowp-side-close, .close-side-menu-icon');
    const body = document.body;
    
    if (mobileToggle) {
        // Add ARIA attributes to mobile toggle
        mobileToggle.setAttribute('aria-label', 'Open mobile menu');
        mobileToggle.setAttribute('aria-expanded', 'false');
        mobileToggle.setAttribute('aria-controls', 'mobile-menu');
        
        // Combined handler for both click and keyboard
        function handleMobileMenuToggle(e) {
            // For keyboard events, only proceed on Enter or Space
            if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') {
                return;
            }
            
            e.preventDefault();
            const isOpen = body.classList.contains('flowp-side-opened');
            
            if (!isOpen) {
                // Opening the menu
                body.classList.add('flowp-side-opened');
                mobileToggle.setAttribute('aria-expanded', 'true');
                mobileToggle.setAttribute('aria-label', 'Close mobile menu');
                mobileToggle.classList.add('toggled-on');
                
                // CRITICAL FIX: Focus management after menu opens
                setTimeout(function() {
                    // Try close button first
                    const closeIcon = document.querySelector('.close-side-menu-icon');
                    if (closeIcon) {
                        // Make sure it's focusable
                        closeIcon.setAttribute('tabindex', '0');
                        closeIcon.focus();
                    } else {
                        // Fallback to first menu link
                        const firstMenuLink = mobileMenu.querySelector('.flowp-side-inner a[href]');
                        if (firstMenuLink) {
                            firstMenuLink.focus();
                        }
                    }
                }, 350); // Slightly longer delay to ensure animation completes
            } else {
                // Closing the menu
                body.classList.remove('flowp-side-opened');
                mobileToggle.setAttribute('aria-expanded', 'false');
                mobileToggle.setAttribute('aria-label', 'Open mobile menu');
                mobileToggle.classList.remove('toggled-on');
            }
        }
        
        // Add both event listeners
        mobileToggle.addEventListener('click', handleMobileMenuToggle);
        mobileToggle.addEventListener('keydown', handleMobileMenuToggle);
    }

    // Make close buttons keyboard accessible
    closeButtons.forEach(button => {
        // Ensure button is focusable
        button.setAttribute('tabindex', '0');
        button.setAttribute('role', 'button');
        button.setAttribute('aria-label', 'Close mobile menu');
        
        function handleClose(e) {
            if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') {
                return;
            }
            
            e.preventDefault();
            body.classList.remove('flowp-side-opened');
            
            if (mobileToggle) {
                mobileToggle.setAttribute('aria-expanded', 'false');
                mobileToggle.setAttribute('aria-label', 'Open mobile menu');
                mobileToggle.classList.remove('toggled-on');
                mobileToggle.focus(); // Return focus to toggle button
            }
        }
        
        button.addEventListener('click', handleClose);
        button.addEventListener('keydown', handleClose);
    });

    // Handle Escape key to close mobile menu
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && body.classList.contains('flowp-side-opened')) {
            body.classList.remove('flowp-side-opened');
            
            if (mobileToggle) {
                mobileToggle.setAttribute('aria-expanded', 'false');
                mobileToggle.setAttribute('aria-label', 'Open mobile menu');
                mobileToggle.classList.remove('toggled-on');
                mobileToggle.focus();
            }
        }
    });

    // Focus trap for mobile menu
    if (mobileMenu) {
        // Add ID for ARIA
        mobileMenu.setAttribute('id', 'mobile-menu');
        
        mobileMenu.addEventListener('keydown', function(e) {
            if (e.key === 'Tab') {
                const focusableElements = mobileMenu.querySelectorAll(
                    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
                );
                
                // Filter visible elements
                const visibleFocusable = Array.from(focusableElements).filter(el => {
                    return el.offsetParent !== null && getComputedStyle(el).visibility !== 'hidden';
                });
                
                if (visibleFocusable.length === 0) return;
                
                const firstFocusable = visibleFocusable[0];
                const lastFocusable = visibleFocusable[visibleFocusable.length - 1];
                
                if (e.shiftKey) { // Shift + Tab
                    if (document.activeElement === firstFocusable) {
                        e.preventDefault();
                        lastFocusable.focus();
                    }
                } else { // Tab
                    if (document.activeElement === lastFocusable) {
                        e.preventDefault();
                        firstFocusable.focus();
                    }
                }
            }
        });
    }

    // Mobile submenu handling
    document.querySelectorAll('.flowp-side-inner .menu-item-has-children').forEach(menuItem => {
        const link = menuItem.querySelector('a');
        const submenu = menuItem.querySelector('.sub-menu');
        
        if (link && submenu) {
            // Remove existing icon if any
            const existingIcon = link.querySelector('.open-sub-menu');
            if (existingIcon) {
                existingIcon.remove();
            }
            
            // Create a proper button for submenu toggle
            const toggleButton = document.createElement('button');
            toggleButton.className = 'open-sub-menu';
            toggleButton.setAttribute('aria-expanded', 'false');
            toggleButton.setAttribute('aria-label', 'Open submenu');
            toggleButton.innerHTML = '<span aria-hidden="true"></span>';
            
            // Insert button after the link
            link.parentNode.insertBefore(toggleButton, link.nextSibling);
            
            // Handle button click
            toggleButton.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                
                const isOpen = submenu.style.display === 'block';
                submenu.style.display = isOpen ? 'none' : 'block';
                this.setAttribute('aria-expanded', !isOpen);
                this.setAttribute('aria-label', isOpen ? 'Open submenu' : 'Close submenu');
                
                // Focus first link in submenu when opening
                if (!isOpen) {
                    const firstLink = submenu.querySelector('a');
                    if (firstLink) {
                        firstLink.focus();
                    }
                }
            });
            
            // Handle keyboard activation
            toggleButton.addEventListener('keydown', function(e) {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.click();
                }
            });
            
            // Add ARIA to parent link
            link.setAttribute('aria-haspopup', 'true');
        }
    });

    // Arrow key navigation for all menus
    const allMenuLinks = document.querySelectorAll('.main-navigation a, .flowp-side-menu a');
    
    allMenuLinks.forEach(function(link) {
        link.addEventListener('keydown', function(e) {
            const visibleLinks = Array.from(allMenuLinks).filter(l => {
                return l.offsetParent !== null && 
                       getComputedStyle(l).visibility !== 'hidden';
            });
            
            const currentIndex = visibleLinks.indexOf(link);
            
            switch(e.key) {
                case 'ArrowUp':
                    e.preventDefault();
                    if (currentIndex > 0) {
                        visibleLinks[currentIndex - 1].focus();
                    }
                    break;
                    
                case 'ArrowDown':
                    e.preventDefault();
                    if (currentIndex < visibleLinks.length - 1) {
                        visibleLinks[currentIndex + 1].focus();
                    }
                    break;
                    
                case 'Home':
                    e.preventDefault();
                    visibleLinks[0].focus();
                    break;
                    
                case 'End':
                    e.preventDefault();
                    visibleLinks[visibleLinks.length - 1].focus();
                    break;
            }
        });
    });

    // Skip links functionality
    const skipLinks = document.querySelectorAll('.skip-link');
    
    skipLinks.forEach(function(skipLink) {
        skipLink.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                targetElement.setAttribute('tabindex', '-1');
                targetElement.focus();
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

}() );