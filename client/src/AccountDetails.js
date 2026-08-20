import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import BottomNav from './BottomNav';

function AccountDetails() {
  const navigate = useNavigate();
  const [user, setUser] = useState({ username: '', email: '', phone: '', profile_picture: '' });
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  useEffect(() => {
    const savedUser = JSON.parse(localStorage.getItem('user'));
    if (savedUser) {
        setUser(savedUser);
        // If they already have a pic, show it. Otherwise use placeholder.
        setPreviewUrl(savedUser.profile_picture || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80");
    }
  }, []);

  // Handle clicking the image to select a file
  const handleImageClick = () => {
    document.getElementById('fileInput').click();
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setPreviewUrl(URL.createObjectURL(file)); // Show immediate preview
    }
  };

  const handleUpdate = async () => {
    setIsLoading(true);
    const currentUser = JSON.parse(localStorage.getItem('user'));

    const formData = new FormData();
    formData.append('username', user.username);
    formData.append('email', user.email);
    formData.append('phone', user.phone);
    if (imageFile) {
        formData.append('profile_pic', imageFile);
    }

    try {
        const response = await axios.put(`http://localhost:3001/users/${currentUser.user_id}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });

        // Merge new data with old data to ensure nothing is lost
        const updatedUser = { ...currentUser, ...response.data };
        
        // If we didn't upload a new pic, ensure we keep the old one in localStorage
        if (!response.data.profile_picture && currentUser.profile_picture) {
            updatedUser.profile_picture = currentUser.profile_picture;
        }

        localStorage.setItem('user', JSON.stringify(updatedUser));
        
        setIsLoading(false);
        setShowSuccessModal(true);

    } catch (error) {
        alert("Error updating profile.");
        setIsLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="header" style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
        <div onClick={() => navigate('/profile')} style={{cursor: 'pointer', background: 'rgba(255,255,255,0.2)', padding: '5px 10px', borderRadius: '10px'}}>⬅</div>
        <h2 style={{margin: 0, fontSize: '20px'}}>Edit Profile</h2>
      </div>

      <div style={{padding: '30px 20px'}}>
        
        {/* Profile Image Uploader */}
        <div style={{textAlign: 'center', marginBottom: '30px'}}>
            <div 
                onClick={handleImageClick}
                style={{
                    width: '110px', height: '110px', margin: '0 auto 15px', 
                    borderRadius: '50%', overflow: 'hidden', 
                    boxShadow: '0 5px 15px rgba(0,0,0,0.1)', 
                    cursor: 'pointer', border: '4px solid white',
                    position: 'relative'
                }}
            >
                <img src={previewUrl} alt="Profile" style={{width: '100%', height: '100%', objectFit: 'cover'}}/>
                
                {/* Camera Overlay hint */}
                <div style={{
                    position: 'absolute', bottom: 0, left: 0, width: '100%', 
                    background: 'rgba(0,0,0,0.5)', color: 'white', fontSize: '10px', padding: '3px'
                }}>
                    📷 Edit
                </div>
            </div>
            {/* Hidden Input */}
            <input 
                type="file" 
                id="fileInput" 
                style={{display: 'none'}} 
                accept="image/*" 
                onChange={handleFileChange} 
            />
            <p style={{color: '#00C853', fontWeight: '600', fontSize: '14px', cursor: 'pointer'}} onClick={handleImageClick}>
                Tap to Change Photo
            </p>
        </div>

        <label className="form-label">Username</label>
        <input 
            className="login-input" 
            value={user.username || ''} 
            onChange={(e) => setUser({...user, username: e.target.value})}
        />

        <label className="form-label">Email Address</label>
        <input 
            className="login-input" 
            value={user.email || ''} 
            onChange={(e) => setUser({...user, email: e.target.value})}
        />

        <label className="form-label">Phone Number</label>
        <input 
            className="login-input" 
            placeholder="Add phone number"
            value={user.phone || ''} 
            onChange={(e) => setUser({...user, phone: e.target.value})}
        />

        <button className="btn" onClick={handleUpdate} disabled={isLoading} style={{marginTop: '30px'}}>
            {isLoading ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      {/* Success Modal */}
      {showSuccessModal && (
        <div style={{position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(5px)', zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
            <div style={{background: 'white', padding: '30px', borderRadius: '20px', width: '80%', maxWidth: '300px', boxShadow: '0 20px 50px rgba(0,200,83,0.2)', textAlign: 'center', animation: 'scaleUp 0.3s ease'}}>
                <div style={{width: '70px', height: '70px', background: '#E8F5E9', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 15px'}}>
                    <svg width="35" height="35" viewBox="0 0 24 24" fill="none" stroke="#00C853" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                </div>
                <h3 style={{margin: '0 0 10px', color: '#2D3436'}}>Profile Updated!</h3>
                <p style={{fontSize: '14px', color: '#636E72', marginBottom: '20px'}}>Your account details have been saved successfully.</p>
                <button onClick={() => {setShowSuccessModal(false); navigate('/profile');}} className="btn" style={{marginTop: 0}}>Great, Thanks!</button>
            </div>
        </div>
      )}

      <BottomNav />
    </div>
  );
}

export default AccountDetails;