// User management functions (Super Admin only)

function renderUsersList() {
    const usersListContainer = document.getElementById('users-list-container');
    if (!usersListContainer) return;

    const users = getAllUsers();
    usersListContainer.innerHTML = '';

    users.forEach(user => {
        const userRow = createUserRow(user);
        usersListContainer.appendChild(userRow);
    });
}

function createUserRow(user) {
    const row = document.createElement('tr');
    row.innerHTML = `
        <td>${user.id}</td>
        <td>${user.username}</td>
        <td>${user.role}</td>
        <td>${user.is_suspended ? '<span style="color: red;">Suspended</span>' : '<span style="color: green;">Active</span>'}</td>
        <td>${formatDate(user.date_added)}</td>
        <td>
            <button class="suspend-btn" data-user-id="${user.id}" data-suspended="${user.is_suspended}">
                ${user.is_suspended ? 'Unsuspend' : 'Suspend'}
            </button>
        </td>
    `;

    const suspendBtn = row.querySelector('.suspend-btn');
    suspendBtn.addEventListener('click', function() {
        const userId = this.getAttribute('data-user-id');
        const isSuspended = this.getAttribute('data-suspended') === 'true';
        handleSuspendUser(userId, !isSuspended);
    });

    return row;
}

function handleSuspendUser(userId, suspend) {
    const result = suspendUser(userId, suspend);
    
    if (result.success) {
        const status = suspend ? 'suspended' : 'unsuspended';
        alert(`User has been ${status} successfully.`);
        renderUsersList();
    } else {
        alert(result.message || 'Failed to update user status.');
    }
}

function handleRegisterAdmin(event) {
    event.preventDefault();
    
    const username = document.getElementById('new-username').value.trim();
    const password = document.getElementById('new-password').value;
    const confirmPassword = document.getElementById('confirm-password').value;
    
    if (!username || !password) {
        alert('Please fill in all fields.');
        return;
    }
    
    if (password !== confirmPassword) {
        alert('Passwords do not match.');
        return;
    }
    
    if (password.length < 6) {
        alert('Password must be at least 6 characters long.');
        return;
    }
    
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== 'superadmin') {
        alert('Only super administrators can register admin accounts.');
        return;
    }
    
    const result = registerAdmin(username, password, currentUser.id);
    
    if (result.success) {
        alert('Admin account created successfully!');
        document.getElementById('register-admin-form').reset();
        renderUsersList();
    } else {
        alert(result.message || 'Failed to create admin account.');
    }
}

// Initialize user management when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('users-list-container')) {
        renderUsersList();
    }
    
    const registerForm = document.getElementById('register-admin-form');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegisterAdmin);
    }
});

