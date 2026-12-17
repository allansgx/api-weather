import { createTheme } from '@mui/material/styles'
import { blue } from '@mui/material/colors'

export const theme = createTheme({
    palette: {
        primary: {
            main: blue[300],
        },
    },
    components: {
        MuiSvgIcon: {
            defaultProps: {
                // Os ícones herdam o tamanho da fonte do elemento pai
                fontSize: 'inherit',
            },
        },
    },
    typography: {
        fontFamily: ['Asap', 'sans-serif'].join(','),
    },
})
