/* =============================================================================
   CommerceOS — PasswordInput Component Tests
   ============================================================================= */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PasswordInput from '../../components/ui/PasswordInput';

describe('PasswordInput Component', () => {
  it('should render as password type by default', () => {
    render(<PasswordInput placeholder="Enter password" data-testid="pwd-input" />);
    const input = screen.getByTestId('pwd-input');
    expect(input).toHaveAttribute('type', 'password');
  });

  it('should toggle to text type when eye icon button is clicked', async () => {
    const user = userEvent.setup();
    render(<PasswordInput placeholder="Enter password" data-testid="pwd-input" />);
    const input = screen.getByTestId('pwd-input');
    const toggleButton = screen.getByRole('button', { name: /show password/i });

    expect(input).toHaveAttribute('type', 'password');
    await user.click(toggleButton);

    expect(input).toHaveAttribute('type', 'text');
    expect(screen.getByRole('button', { name: /hide password/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /hide password/i }));
    expect(input).toHaveAttribute('type', 'password');
  });

  it('should support isError prop for styling', () => {
    render(<PasswordInput isError={true} data-testid="pwd-input" />);
    const input = screen.getByTestId('pwd-input');
    expect(input.className).toContain('input-error');
  });
});
