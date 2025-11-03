// Authentication functions

function login(username, password) {
    const users = getUsers();
    const user = users.find(u => u.username === username && u.password === password);
    
    if (!user) {
        return { success: false, message: 'Invalid username or password' };
    }
    
    if (user.is_suspended) {
        return { success: false, message: 'Your account has been suspended' };
    }
    
    // Remove password from user object before storing
    const { password: _, ...userWithoutPassword } = user;
    setCurrentUser(userWithoutPassword);
    
    return { success: true, user: userWithoutPassword };
}

function registerAdmin(username, password, createdBy) {
    const users = getUsers();
    
    // Check if username already exists
    if (users.find(u => u.username === username)) {
        return { success: false, message: 'Username already exists' };
    }
    
    // Create new admin user
    const newAdmin = {
        id: getNextUserId(),
        username: username,
        password: password, // In production, this should be hashed
        role: 'admin',
        is_suspended: false,
        date_added: new Date().toISOString(),
        created_by: createdBy
    };
    
    users.push(newAdmin);
    saveUsers(users);
    
    return { success: true, user: newAdmin };
}

function suspendUser(userId, suspend) {
    const users = getUsers();
    const userIndex = users.findIndex(u => u.id === parseInt(userId));
    
    if (userIndex === -1) {
        return { success: false, message: 'User not found' };
    }
    
    users[userIndex].is_suspended = suspend;
    saveUsers(users);
    
    return { success: true };
}

function getAllUsers() {
    return getUsers().map(({ password, ...user }) => user); // Remove passwords
}

function requireAuth(requiredRole = null) {
    const currentUser = getCurrentUser();
    
    if (!currentUser) {
        window.location.href = 'index.html';
        return null;
    }
    
    if (requiredRole && currentUser.role !== requiredRole) {
        alert('You do not have permission to access this page');
        window.location.href = currentUser.role === 'superadmin' ? 'dashboard.html' : 'pos.html';
        return null;
    }
    
    return currentUser;
}

