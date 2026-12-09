import { useState } from 'react';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import VisibilityOffRoundedIcon from '@mui/icons-material/VisibilityOffRounded';

/** A password TextField with a show/hide toggle */
export default function PasswordField(props) {
    const [visible, setVisible] = useState(false);
    return (
        <TextField
            {...props}
            type={visible ? 'text' : 'password'}
            slotProps={{
                ...props.slotProps,
                input: {
                    endAdornment: (
                        <InputAdornment position="end">
                            <IconButton onClick={() => setVisible(!visible)} edge="end" aria-label={visible ? 'Hide password' : 'Show password'}>
                                {visible ? <VisibilityOffRoundedIcon /> : <VisibilityRoundedIcon />}
                            </IconButton>
                        </InputAdornment>
                    ),
                },
            }}
        />
    );
}
