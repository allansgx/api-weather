import { useEffect, useState, type FormEvent } from 'react'
import Box from '@mui/material/Box'
import TextField from '@mui/material/TextField'
import Autocomplete from '@mui/material/Autocomplete'
import { Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material'
import { useRequestCompleteLocation } from '../../hooks/Request/useRequestCompleteLocation'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { useLocationContext } from '../../contexts/LocationContext'
import type { GeoapifyPlace } from '../../types/geoapify'

const MIN_SEARCH_LENGTH = 2
const SEARCH_DEBOUNCE_MS = 300

interface LocationSelectProps {
    /** Nome da localização atual, exibido no botão */
    label: string
}

export default function LocationSelect({ label }: LocationSelectProps) {
    const { setLocation } = useLocationContext()
    const { getCompleteLocation } = useRequestCompleteLocation()

    const [open, setOpen] = useState(false)
    const [inputValue, setInputValue] = useState('')
    const [selected, setSelected] = useState<GeoapifyPlace | null>(null)
    const [options, setOptions] = useState<GeoapifyPlace[]>([])
    const [isSearching, setIsSearching] = useState(false)

    const searchText = useDebouncedValue(inputValue.trim(), SEARCH_DEBOUNCE_MS)

    useEffect(() => {
        // Não busca de novo quando o texto é o da cidade que acabou de ser escolhida
        if (searchText.length < MIN_SEARCH_LENGTH || searchText === selected?.formatted) {
            setIsSearching(false)
            return
        }

        let ignore = false
        setIsSearching(true)

        getCompleteLocation(searchText)
            .then((data) => {
                if (!ignore) setOptions(data.results ?? [])
            })
            .catch((error: unknown) => {
                console.error('Falha ao buscar sugestões de cidades:', error)
                if (!ignore) setOptions([])
            })
            .finally(() => {
                if (!ignore) setIsSearching(false)
            })

        return () => {
            ignore = true
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchText])

    const resetSearch = () => {
        setInputValue('')
        setSelected(null)
        setOptions([])
    }

    const handleClose = () => {
        setOpen(false)
        resetSearch()
    }

    const handleConfirm = (event?: FormEvent) => {
        // O Enter dentro do formulário não deve recarregar a página
        event?.preventDefault()

        if (!selected) {
            return
        }

        setLocation({
            query: `${selected.lat},${selected.lon}`,
            label: selected.city ?? selected.formatted,
        })
        handleClose()
    }

    // Mantém a opção escolhida na lista, mesmo depois que novas sugestões chegam
    const visibleOptions =
        selected && !options.some((option) => option.place_id === selected.place_id) ? [selected, ...options] : options

    return (
        <div>
            <Button onClick={() => setOpen(true)} aria-label={`Change location (current: ${label})`}>
                {label}
            </Button>

            <Dialog open={open} onClose={handleClose}>
                <Box component="form" onSubmit={handleConfirm}>
                    <DialogTitle>Search your location:</DialogTitle>
                    <DialogContent>
                        <Autocomplete
                            id="location-autocomplete"
                            sx={{ width: 300, mt: 1 }}
                            options={visibleOptions}
                            value={selected}
                            onChange={(_event, place) => setSelected(place)}
                            inputValue={inputValue}
                            onInputChange={(_event, value) => setInputValue(value)}
                            // As sugestões já vêm filtradas pela API
                            filterOptions={(place) => place}
                            getOptionLabel={(place) => place.formatted}
                            isOptionEqualToValue={(option, value) => option.place_id === value.place_id}
                            autoHighlight
                            loading={isSearching}
                            noOptionsText={inputValue.trim().length < MIN_SEARCH_LENGTH ? 'Type a city name' : 'No cities found'}
                            renderOption={({ key, ...optionProps }, place) => (
                                <li key={key} {...optionProps}>
                                    {place.formatted}
                                </li>
                            )}
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    autoFocus
                                    label="Search here"
                                    InputProps={{
                                        ...params.InputProps,
                                        endAdornment: (
                                            <>
                                                {isSearching && <CircularProgress color="inherit" size={18} />}
                                                {params.InputProps.endAdornment}
                                            </>
                                        ),
                                    }}
                                    inputProps={{
                                        ...params.inputProps,
                                        autoComplete: 'new-password', // desativa o autocompletar do navegador
                                    }}
                                />
                            )}
                        />
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={handleClose}>Cancel</Button>
                        <Button type="submit" disabled={!selected}>
                            Ok
                        </Button>
                    </DialogActions>
                </Box>
            </Dialog>
        </div>
    )
}
