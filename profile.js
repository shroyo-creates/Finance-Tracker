// Profile Page JavaScript
document.addEventListener('DOMContentLoaded', async () => {
  const authenticated = await checkAuth();
  if (!authenticated) return;
  
  await loadProfileData();
  setupEventListeners();
});

async function loadProfileData() {
  try {
    const response = await fetch('/api/profile');
    const data = await response.json();
    
    document.getElementById('profileName').textContent = data.name;
    document.getElementById('profileEmail').textContent = data.email;
    document.getElementById('infoName').textContent = data.name;
    document.getElementById('infoEmail').textContent = data.email;
  } catch (error) {
    console.error('Error loading profile:', error);
  }
}

function setupEventListeners() {
  // Edit profile modal
  document.getElementById('editProfileBtn').addEventListener('click', () => {
    document.getElementById('editName').value = document.getElementById('profileName').textContent;
    document.getElementById('editProfileModal').classList.add('active');
  });
  
  document.getElementById('closeEditModal').addEventListener('click', closeEditModal);
  document.getElementById('cancelEditProfile').addEventListener('click', closeEditModal);
  
  document.getElementById('editProfileForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const name = document.getElementById('editName').value;
    
    try {
      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name })
      });
      
      if (response.ok) {
        showNotification('Profile updated successfully');
        closeEditModal();
        await loadProfileData();
        await checkAuth(); // Update navbar
      } else {
        showNotification('Failed to update profile', 'error');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      showNotification('An error occurred', 'error');
    }
  });
  
  // Change password modal
  document.getElementById('changePasswordBtn').addEventListener('click', () => {
    document.getElementById('changePasswordModal').classList.add('active');
  });
  
  document.getElementById('closePasswordModal').addEventListener('click', closePasswordModal);
  document.getElementById('cancelPassword').addEventListener('click', closePasswordModal);
  
  document.getElementById('changePasswordForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    if (newPassword !== confirmPassword) {
      showNotification('Passwords do not match', 'error');
      return;
    }
    
    if (newPassword.length < 6) {
      showNotification('Password must be at least 6 characters', 'error');
      return;
    }
    
    try {
      const response = await fetch('/api/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword })
      });
      
      const data = await response.json();
      
      if (response.ok) {
        showNotification('Password changed successfully');
        closePasswordModal();
        document.getElementById('changePasswordForm').reset();
      } else {
        showNotification(data.error || 'Failed to change password', 'error');
      }
    } catch (error) {
      console.error('Error changing password:', error);
      showNotification('An error occurred', 'error');
    }
  });
}

function closeEditModal() {
  document.getElementById('editProfileModal').classList.remove('active');
}

function closePasswordModal() {
  document.getElementById('changePasswordModal').classList.remove('active');
}