import React, { useState, useContext } from "react";
import api from '../../services/api';
import { AuthContext } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function DeveloperLogin(){
  const { login: setAuth } = useContext(AuthContext);
  const [form, setForm] = useState({ email: '', password: '' });
  const navigate = useNavigate();

  const handleChange = (e)=> setForm({...form, [e.target.name]: e.target.value });
  const handleSubmit = async (e)=>{
    e.preventDefault();
    const res = await api.post('/auth/login', form);
    setAuth({ user: res.data.user, accessToken: res.data.accessToken, refreshToken: res.data.refreshToken });
    navigate('/developer');
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Developer Login</h2>
      <form onSubmit={handleSubmit}>
        <input name="email" placeholder="Email" value={form.email} onChange={handleChange} required />
        <input name="password" placeholder="Password" type="password" value={form.password} onChange={handleChange} required />
        <button type="submit">Login</button>
      </form>
    </div>
  );
}
