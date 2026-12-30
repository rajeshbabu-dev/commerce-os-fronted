/* =============================================================================
   CommerceOS — SignUpPage Unit Tests
   ============================================================================= */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import SignUpPage from '../../pages/SignUpPage';
import { AuthProvider } from '../../context/AuthContext';
import * as authApi from '../../api/auth';

vi.mock('../../api/auth', () => ({
  signUp: vi.fn(),
  login: vi.fn(),
  logout: vi.fn(),
  getCurrentUser: vi.fn().mockResolvedValue(null),
}));

describe('SignUpPage — Role Selection & Validation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  const renderComponent = () =>
    render(
      <BrowserRouter>
        <AuthProvider>
          <SignUpPage />
        </AuthProvider>
      </BrowserRouter>,
    );

  it('renders role options for Admin and Viewer', () => {
    renderComponent();
    expect(screen.getByText('Admin')).toBeInTheDocument();
    expect(screen.getByText('Viewer')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /create admin account/i })).toBeInTheDocument();
  });

  it('requires Company / Store Name when Admin is selected', async () => {
    renderComponent();

    // Fill only username, email, password
    fireEvent.change(screen.getByLabelText(/username/i), { target: { value: 'alexadmin' } });
    fireEvent.change(screen.getByLabelText(/work email/i), { target: { value: 'alex@company.com' } });
    fireEvent.change(screen.getByLabelText(/^password \*/i), { target: { value: 'Password123!' } });
    fireEvent.change(screen.getByLabelText(/confirm password/i), { target: { value: 'Password123!' } });

    // Submit
    fireEvent.click(screen.getByRole('button', { name: /create admin account/i }));

    expect(await screen.findByText('Company / Store name is required.')).toBeInTheDocument();
    expect(authApi.signUp).not.toHaveBeenCalled();
  });

  it('allows Viewer registration without Company Name', async () => {
    vi.mocked(authApi.signUp).mockResolvedValue({
      id: '123',
      username: 'vieweruser',
      email: 'viewer@company.com',
      roles: ['VIEWER'],
      permissions: [],
      createdAt: '2026-08-28',
      updatedAt: '2026-08-28',
    });

    renderComponent();

    // Switch to Viewer
    fireEvent.click(screen.getByText('Viewer'));
    expect(screen.getByRole('button', { name: /create viewer account/i })).toBeInTheDocument();

    // Fill form without company name
    fireEvent.change(screen.getByLabelText(/username/i), { target: { value: 'vieweruser' } });
    fireEvent.change(screen.getByLabelText(/work email/i), { target: { value: 'viewer@company.com' } });
    fireEvent.change(screen.getByLabelText(/^password \*/i), { target: { value: 'Password123!' } });
    fireEvent.change(screen.getByLabelText(/confirm password/i), { target: { value: 'Password123!' } });

    // Submit
    fireEvent.click(screen.getByRole('button', { name: /create viewer account/i }));

    await waitFor(() => {
      expect(authApi.signUp).toHaveBeenCalledWith({
        username: 'vieweruser',
        email: 'viewer@company.com',
        password: 'Password123!',
        role: 'VIEWER',
        companyName: undefined,
      });
    });
  });

  it('submits Admin registration with company name', async () => {
    vi.mocked(authApi.signUp).mockResolvedValue({
      id: '456',
      username: 'adminuser',
      email: 'admin@acme.com',
      roles: ['ADMIN'],
      permissions: [],
      createdAt: '2026-08-28',
      updatedAt: '2026-08-28',
    });

    renderComponent();

    fireEvent.change(screen.getByLabelText(/company \/ store name/i), { target: { value: 'Acme Corp' } });
    fireEvent.change(screen.getByLabelText(/username/i), { target: { value: 'adminuser' } });
    fireEvent.change(screen.getByLabelText(/work email/i), { target: { value: 'admin@acme.com' } });
    fireEvent.change(screen.getByLabelText(/^password \*/i), { target: { value: 'Password123!' } });
    fireEvent.change(screen.getByLabelText(/confirm password/i), { target: { value: 'Password123!' } });

    fireEvent.click(screen.getByRole('button', { name: /create admin account/i }));

    await waitFor(() => {
      expect(authApi.signUp).toHaveBeenCalledWith({
        username: 'adminuser',
        email: 'admin@acme.com',
        password: 'Password123!',
        role: 'ADMIN',
        companyName: 'Acme Corp',
      });
    });
  });

  it('rejects password mismatch', async () => {
    renderComponent();

    fireEvent.change(screen.getByLabelText(/company \/ store name/i), { target: { value: 'Acme Corp' } });
    fireEvent.change(screen.getByLabelText(/username/i), { target: { value: 'adminuser' } });
    fireEvent.change(screen.getByLabelText(/work email/i), { target: { value: 'admin@acme.com' } });
    fireEvent.change(screen.getByLabelText(/^password \*/i), { target: { value: 'Password123!' } });
    fireEvent.change(screen.getByLabelText(/confirm password/i), { target: { value: 'Mismatch999!' } });

    fireEvent.click(screen.getByRole('button', { name: /create admin account/i }));

    expect(await screen.findByText('Passwords do not match')).toBeInTheDocument();
    expect(authApi.signUp).not.toHaveBeenCalled();
  });

  it('auto-logs in after successful signup', async () => {
    vi.mocked(authApi.signUp).mockResolvedValue({
      id: '789',
      username: 'newadmin',
      email: 'newadmin@acme.com',
      roles: ['ADMIN'],
      permissions: [],
      createdAt: '2026-08-28',
      updatedAt: '2026-08-28',
    });
    vi.mocked(authApi.login).mockResolvedValue({
      accessToken: 'mock-access',
      refreshToken: 'mock-refresh',
    });

    renderComponent();

    fireEvent.change(screen.getByLabelText(/company \/ store name/i), { target: { value: 'Acme Corp' } });
    fireEvent.change(screen.getByLabelText(/username/i), { target: { value: 'newadmin' } });
    fireEvent.change(screen.getByLabelText(/work email/i), { target: { value: 'newadmin@acme.com' } });
    fireEvent.change(screen.getByLabelText(/^password \*/i), { target: { value: 'Password123!' } });
    fireEvent.change(screen.getByLabelText(/confirm password/i), { target: { value: 'Password123!' } });

    fireEvent.click(screen.getByRole('button', { name: /create admin account/i }));

    await waitFor(() => {
      expect(authApi.login).toHaveBeenCalledWith({
        email: 'newadmin@acme.com',
        password: 'Password123!',
      });
    });
  });

  it('displays backend error message when signup fails', async () => {
    vi.mocked(authApi.signUp).mockRejectedValue({
      response: {
        status: 409,
        data: { message: 'A user with this email already exists' },
      },
    });

    renderComponent();

    fireEvent.change(screen.getByLabelText(/company \/ store name/i), { target: { value: 'Acme Corp' } });
    fireEvent.change(screen.getByLabelText(/username/i), { target: { value: 'dupuser' } });
    fireEvent.change(screen.getByLabelText(/work email/i), { target: { value: 'dup@acme.com' } });
    fireEvent.change(screen.getByLabelText(/^password \*/i), { target: { value: 'Password123!' } });
    fireEvent.change(screen.getByLabelText(/confirm password/i), { target: { value: 'Password123!' } });

    fireEvent.click(screen.getByRole('button', { name: /create admin account/i }));

    expect(await screen.findByText('A user with this email already exists')).toBeInTheDocument();
  });

  it('displays friendly message on network error', async () => {
    vi.mocked(authApi.signUp).mockRejectedValue({
      code: 'ERR_NETWORK',
      message: 'Network Error',
    });

    renderComponent();

    fireEvent.change(screen.getByLabelText(/company \/ store name/i), { target: { value: 'Acme Corp' } });
    fireEvent.change(screen.getByLabelText(/username/i), { target: { value: 'netuser' } });
    fireEvent.change(screen.getByLabelText(/work email/i), { target: { value: 'net@acme.com' } });
    fireEvent.change(screen.getByLabelText(/^password \*/i), { target: { value: 'Password123!' } });
    fireEvent.change(screen.getByLabelText(/confirm password/i), { target: { value: 'Password123!' } });

    fireEvent.click(screen.getByRole('button', { name: /create admin account/i }));

    expect(
      await screen.findByText(/Unable to reach the server/i),
    ).toBeInTheDocument();
  });
});
