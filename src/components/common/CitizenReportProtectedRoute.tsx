import React from 'react';
import { Outlet } from 'react-router-dom';
import { LoadingState } from '../ui/LoadingState';
import { useAuth } from '../../context/AuthContext';

export const CitizenReportProtectedRoute: React.FC = () => {
  const { loading } = useAuth();

  if (loading) {
    return <LoadingState message="Checking your session..." className="min-h-screen" />;
  }

  return <Outlet />;
};