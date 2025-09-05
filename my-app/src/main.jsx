import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import './index.css';

import Home from './App';
import FreelancerSignup from './freelancerSingup';
import FreelancerLogin from './freelancerLogin';
import ClientSignup from './clientSingup';
import ClientLogin from './clientLogin';
import ClientLeadingpage from './clientLeadingpage';
import AddProjects from './addClientProjects';
import ClientProject from './clientProject'; 
import FreelancerBid from './freelancerBid'; 
import AboutUs from './aboutus'; 
import ContectUs from './contectus'; 
import AboutUs1 from './aboutus1'; 
import ContectUs1 from './contectus1';
import AssignedProjects from './projectassined';
import DownloadWork from './downloadwork';
import AdminLogin from './adminLogin';
import AdminClient from './adminClient';
import AdminFreelancer from './adminFreelancer';
import AdminProject from './adminProject';




createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/freelancer-signup" element={<FreelancerSignup />} />
        <Route path="/freelancer-login" element={<FreelancerLogin />} />
        <Route path="/client-signup" element={<ClientSignup />} />
        <Route path="/client-login" element={<ClientLogin />} />
        <Route path="/client-leadingpage" element={<ClientLeadingpage />} />
        <Route path="/Add-Projects" element={<AddProjects />} />
        <Route path="/client-Project" element={<ClientProject />} />
        <Route path="/Freelancer-Bid" element={<FreelancerBid />} />
        <Route path="/About-us" element={<AboutUs />} />
        <Route path="/Contect-Us" element={<ContectUs />} />
        <Route path="/About-us1" element={<AboutUs1 />} />
        <Route path="/Contect-Us1" element={<ContectUs1 />} />
        <Route path="/Assigned-Projects" element={<AssignedProjects />} />
         <Route path="/Download-Work" element={<DownloadWork />} />
         <Route path="/Admin-Login" element={< AdminLogin />} />
          <Route path="/Admin-Client" element={<AdminClient />} />
           <Route path="/Admin-Freelancer" element={<AdminFreelancer />} />
            <Route path="/Admin-Project" element={<AdminProject />} />
            
      </Routes>
    </BrowserRouter>
  </StrictMode>
);
