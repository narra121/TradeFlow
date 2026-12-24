import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { RithmicBranding, rithmicNotices } from '../connections/RithmicBranding';
import { RithmicNotes } from '../connections/PullFields';

describe('RithmicBranding', () => {
  it('shows both logos and the four Rithmic and OMNE notices with the year', () => {
    render(<RithmicBranding />);
    expect(screen.getByAltText('Trading Platform by Rithmic')).toHaveAttribute('src', '/brand/rithmic/trading-platform-by-rithmic.png');
    expect(screen.getByAltText('Powered by OMNE')).toHaveAttribute('src', '/brand/rithmic/powered-by-omne.png');
    for (const n of rithmicNotices()) expect(screen.getByText(n)).toBeInTheDocument();
    expect(rithmicNotices(2027)[0]).toBe('The R | Protocol API™ software is Copyright © 2027 by Rithmic, LLC. All rights reserved.');
    expect(rithmicNotices(2027)[2]).toContain('Copyright © 2027 by Omnesys, LLC and Omnesys Technologies, Inc.');
    expect(rithmicNotices(2027)[3]).toBe('Powered by OMNE™ is a trademark of Omnesys, LLC and Omnesys Technologies, Inc. All rights reserved.');
  });

  it('names a logo in text while its file is missing', () => {
    render(<RithmicBranding />);
    fireEvent.error(screen.getByAltText('Powered by OMNE'));
    expect(screen.queryByAltText('Powered by OMNE')).not.toBeInTheDocument();
    expect(screen.getByText('Powered by OMNE')).toBeInTheDocument();
  });

  it('is part of the notes on the Rithmic connect and password forms', () => {
    render(<RithmicNotes />);
    expect(screen.getByTestId('rithmic-branding')).toBeInTheDocument();
  });
});
