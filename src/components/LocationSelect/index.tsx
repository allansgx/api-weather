import { useEffect, useState } from 'react'
import Box from '@mui/material/Box'
import TextField from '@mui/material/TextField'
import Autocomplete from '@mui/material/Autocomplete'
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, type DialogProps } from '@mui/material'
import { useRequestCompleteLocation } from '../../hooks/Request/useRequestCompleteLocation'
import { useLocationContext } from '../../contexts/LocationContext'
import type { GeoapifyPlace } from '../../types/geoapify'

export default function LocationSelect() {
    const [open, setOpen] = useState(false)
    const { getCompleteLocation } = useRequestCompleteLocation()
    const { location, setLocation } = useLocationContext()

    const [completes, setCompletes] = useState<GeoapifyPlace[]>([])
    const [text, setText] = useState('')

    const handleClickOpen = () => {
        setOpen(true)
    }

    const handleClose: DialogProps['onClose'] = (_event, reason) => {
        if (reason !== 'backdropClick') {
            setOpen(false)
        }
    }

    const handleCancel = () => {
        setOpen(false)
    }

    const handleConfirmLocation = () => {
        setLocation(text)
        setOpen(false)
    }

    useEffect(() => {
        if (!text) {
            setCompletes([])
            return
        }

        getCompleteLocation(text)
            .then((data) => setCompletes(data.results ?? []))
            .catch((error: unknown) => console.error('Falha ao buscar sugestões de cidades:', error))
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [text])

    return (
        <div>
            <Button onClick={handleClickOpen}>{location}</Button>

            <Dialog disableEscapeKeyDown open={open} onClose={handleClose}>
                <DialogTitle>Search your location:</DialogTitle>
                <DialogContent>
                    <Box component="form" sx={{ display: 'flex', flexWrap: 'wrap' }}>
                        <FormControl sx={{ m: 1, minWidth: 120 }}>
                            <Autocomplete
                                id="location-autocomplete"
                                sx={{ width: 300 }}
                                options={completes}
                                autoHighlight
                                getOptionLabel={(complete) => complete.formatted}
                                renderOption={(props, complete) => (
                                    <Box component="li" sx={{ '& > img': { mr: 2, flexShrink: 0 } }} {...props}>
                                        {complete.formatted}
                                    </Box>
                                )}
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        label="Search here"
                                        onChange={(e) => setText(e.target.value)}
                                        value={text}
                                        inputProps={{
                                            ...params.inputProps,
                                            autoComplete: 'new-password', // desativa o autocompletar do navegador
                                        }}
                                    />
                                )}
                            />
                        </FormControl>
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCancel}>Cancel</Button>
                    <Button onClick={handleConfirmLocation}>Ok</Button>
                </DialogActions>
            </Dialog>
        </div>
    )
}
