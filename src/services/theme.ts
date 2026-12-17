import { createTheme } from '@mui/material/styles'

export const theme = createTheme({
    palette: {
        mode: 'dark',
        primary: {
            main: '#ffffff',
        },
        background: {
            paper: 'rgba(14, 22, 40, 0.92)',
        },
    },
    shape: {
        borderRadius: 14,
    },
    typography: {
        fontFamily: ['Outfit', 'system-ui', 'sans-serif'].join(','),
        button: {
            textTransform: 'none',
            fontWeight: 500,
        },
    },
    components: {
        MuiSvgIcon: {
            defaultProps: {
                // Os ícones herdam o tamanho da fonte do elemento pai
                fontSize: 'inherit',
            },
        },
        MuiPaper: {
            styleOverrides: {
                root: {
                    backgroundImage: 'none',
                    backdropFilter: 'blur(24px)',
                },
            },
        },
    },
})
