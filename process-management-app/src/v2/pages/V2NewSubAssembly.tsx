import { useRef, useState } from 'react';
import { Box, Button, Card, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, Grid2, InputLabel, List, ListItem, ListItemButton, ListItemText, MenuItem, Select, TextField, Typography } from '@mui/material';
import { useAppDispatch, useAppSelector } from '../../hooks/redux-hooks';
import { useEffect } from 'react';
import { Add } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import AddNewIconButton from '../../components/AddNewIconButton';
import { VisuallyHiddenInput } from '../../constants';
import { createAttachment, createImage, fetchBOListByMachine, fetchBoughtOutList, fetchMachineList, fetchPartsList, fetchPartsListByMachine } from '../../slices/machineSlice';
import { checkAssemblyName, createSubAssembly, fetchSubAssembly } from '../../slices/assemblySlice';
import DisplaySnackbar from '../../utils/DisplaySnackbar';
import { useSnackbar } from 'notistack';
import { MdDeleteOutline } from 'react-icons/md';
import { IoMdCloseCircle } from "react-icons/io";
import { FcAddImage } from "react-icons/fc";
import V2PageShell from '../components/V2PageShell';
import V2Drawer from '../components/V2Drawer';
import V2Panel from '../components/V2Panel';
import { v2Colors } from '../theme';

const iconActionSx = {
  width: 26, height: 26, borderRadius: '4px', border: `1px solid ${v2Colors.line}`,
  backgroundColor: v2Colors.surface, color: v2Colors.muted, cursor: 'pointer',
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flex: 'none',
};

const rowSx = {
  display: 'flex', alignItems: 'center', gap: 1.25, padding: '10px 12px',
  border: `1px solid ${v2Colors.line}`, borderRadius: '6px', mb: 1,
  backgroundColor: v2Colors.surface,
};

export default function V2NewSubAssembly() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { enqueueSnackbar } = useSnackbar()

  const { machines, parts, boughtoutByMachines, partsByMachines } = useAppSelector(
    (state) => state.machine
  );

  const [subAssemblyParts, setSubAssemblyParts] = useState<Array<{ id: number, sub_assembly_id: number, name: string, part_id: string, part_name: string, qty: number }>>([])
  const [subAssemblyBoughtouts, setSubAssemblyBoughtouts] = useState<Array<{ id: number, sub_assembly_id: number, name: string, bought_out_id: string, bought_out_name: string, qty: number }>>([])

  const [subAssemblyFiles, setSubAssemblyFiles] = useState<Array<any>>([])
  const [subAssemblyFileNames, setSubAssemblyFileNames] = useState<Array<string>>([])
  const [fileAdded, setFileAdded] = useState("")

  const [selectedSubAssembly, setSelectedSubAssembly] = useState<{ id: number, name: string, serial_no: string }>({ id: 0, name: '', serial_no: '' });

  const [errors, setErrors] = useState<any>();
  const [selectedMachines, setSelectedMachines] = useState<Array<any>>([])
  const [showMachineDialog, setMachineDialog] = useState(false)
  const [tempSelectedMachineNames, setTempSelectedMachineNames] = useState<Array<string>>([])
  const [removeMachineDialog, setRemoveMachineDialog] = useState({
    dialog: false,
    machineId: '',
    machineName: ''
  })

  const [subAssemblyImage, setSubAssemblyImage] = useState<any>()
  const [subAssemblyImageName, setSubAssemblyImageName] = useState<string>()

  useEffect(() => {
    dispatch(fetchSubAssembly()).unwrap()
    dispatch(fetchMachineList())
  }, [dispatch])

  useEffect(() => {
    if (selectedMachines.length > 0) {
      dispatch(fetchPartsListByMachine({ machines: selectedMachines?.map((machine: any) => machines.find((m: any) => m.machine_name == machine).id) })).unwrap()
      dispatch(fetchBOListByMachine({ machines: selectedMachines?.map((machine: any) => machines.find((m: any) => m.machine_name == machine).id) })).unwrap()
    }
  }, [selectedMachines])

  const handleSubmit = () => {
    setErrors({})

    if (selectedSubAssembly.name.length == 0) {
      setErrors({ ...errors, name: 'Enter sub assembly name' })
    }
    if (selectedSubAssembly.serial_no.length == 0) {
      setErrors({ ...errors, serial_no: 'Enter serial no' })
    }

    if (subAssemblyParts.filter((sap) => sap.sub_assembly_id == selectedSubAssembly.id).length == 0 &&
      subAssemblyBoughtouts.filter((sab) => sab.sub_assembly_id == selectedSubAssembly.id).length == 0) {
      DisplaySnackbar('Part or Boughtout is required', 'error', enqueueSnackbar)
    } else if (subAssemblyParts.filter((sap) => sap.sub_assembly_id == selectedSubAssembly.id)
      .filter((sap) => sap.part_id.length == 0).length > 0) {
      DisplaySnackbar('Select valid part', 'error', enqueueSnackbar)
    } else if (subAssemblyBoughtouts.filter((sap) => sap.sub_assembly_id == selectedSubAssembly.id)
      .filter((sab) => sab.bought_out_id.length == 0).length > 0) {
      DisplaySnackbar('Select valid boughtout', 'error', enqueueSnackbar)
    } else if (selectedMachines.length == 0) {
      DisplaySnackbar('Select machine', 'error', enqueueSnackbar)
    } else {
      dispatch(checkAssemblyName({ checkName: selectedSubAssembly.name, type: 'Sub Assembly' })).unwrap()
        .then((res) => {
          if (res == 'Success') {
            let sub_assembly: any = {
              sub_assembly_name: selectedSubAssembly.name,
              serial_no: selectedSubAssembly.serial_no
            }
            const subAssemblyDetails: any = []
            subAssemblyParts.filter((sap) => sap.sub_assembly_id == selectedSubAssembly.id).map((parts) => {
              subAssemblyDetails.push({
                part_id: parts.part_id,
                qty: parts.qty
              })
            })
            subAssemblyBoughtouts.filter((sap) => sap.sub_assembly_id == selectedSubAssembly.id).map((boughtouts) => {
              subAssemblyDetails.push({
                bought_out_id: boughtouts.bought_out_id,
                qty: boughtouts.qty
              })
            })
            sub_assembly = { ...sub_assembly, sub_assembly_detail: subAssemblyDetails }

            const machine_list: any = []
            selectedMachines.forEach((m) => {
              machine_list.push(machines.find((f) => m == f.machine_name)?.id)
            })
            sub_assembly = { ...sub_assembly, machine_list: machine_list }

            dispatch(createSubAssembly(sub_assembly)).unwrap().then((res) => {
              DisplaySnackbar(`${res.message}`, res.message.includes('success') ? "success" : "error", enqueueSnackbar)
              if (res.message.includes('success')) {
                if (subAssemblyImage) {
                  uploadImage(res.id)
                }
                if (subAssemblyFiles.length > 0) {
                  DisplaySnackbar('Uploading attachments', "success", enqueueSnackbar)
                  uploadAttachments(res.id)
                } else {
                  navigate(-1)
                }
              }
            }).catch((err) => {
              DisplaySnackbar(err.message, 'error', enqueueSnackbar)
            })
          } else {
            DisplaySnackbar(res, 'error', enqueueSnackbar)
          }
        })
    }
  }

  const uploadImage = (id: string) => {
    dispatch(createImage({
      files: [subAssemblyImage], type: 'sub_assembly', type_id: id, image_name: subAssemblyImageName
    }))
  }

  const uploadAttachments = (id: string) => {
    dispatch(createAttachment({
      files: subAssemblyFiles, type: 'sub_assembly',
      type_id: id
    })).unwrap()
      .then((res: any) => {
        DisplaySnackbar(res, res.includes('success') ? "success" : "error", enqueueSnackbar)
        navigate(-1)
      })
      .catch((err: any) => {
        DisplaySnackbar(err.message, 'error', enqueueSnackbar)
        navigate(-1)
      })
  }

  const fileInputRef = useRef<HTMLInputElement>(null);
  const handleCardClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (event: any) => {
    const file = event.target.files[0];
    if (file) {
      setSubAssemblyImage(file)
      setSubAssemblyImageName(file.name)
    }
  };

  return (
    <V2PageShell currentPage="assemblySettings">
      <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 2, pb: 2, mb: 3, borderBottom: `2px solid ${v2Colors.ink}` }}>
        <Box>
          <Typography sx={{ fontSize: '11px', letterSpacing: '.09em', textTransform: 'uppercase', color: v2Colors.faint, fontWeight: 600, mb: 0.5 }}>Assembly → Sub Assembly</Typography>
          <Typography variant="h4" sx={{ fontSize: '25px' }}>New Sub Assembly</Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button variant="outlined" onClick={() => navigate(-1)}>Cancel</Button>
          <Button variant="contained" color="secondary" onClick={() => handleSubmit()}>Save Sub Assembly</Button>
        </Box>
      </Box>

      <Grid2 container spacing={3}>
      <Grid2 size={12}>
      <V2Panel title="Basic Details" sx={{ mb: 0 }}>
        <Grid2 container spacing={3}>
          <Grid2 size="auto">
            <Box sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Card sx={{ borderRadius: '50%', height: '96px', width: '96px', overflow: 'hidden' }}>
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '96px', width: '96px', cursor: 'pointer', backgroundColor: v2Colors.surface2 }}
                  onClick={handleCardClick}>
                  {subAssemblyImage ? <img src={URL.createObjectURL(subAssemblyImage)} style={{ height: '96px', width: '96px', objectFit: 'cover' }}
                  /> : <FcAddImage style={{ height: '42px', width: '42px' }} />}
                  <input
                    type="file"
                    accept='image/png, image/jpeg'
                    ref={fileInputRef}
                    style={{ display: "none" }}
                    onChange={handleFileChange}
                  />
                </Box>
              </Card>
            </Box>
          </Grid2>
          <Grid2 size="grow">
            <Grid2 container spacing={2}>
              <Grid2 size={{ xs: 12, sm: 6 }}>
                <TextField
                  size='small'
                  variant="outlined"
                  fullWidth
                  required
                  label="Sub Assembly Name"
                  name="sub_assembly_name"
                  value={selectedSubAssembly?.name}
                  error={!!errors?.name}
                  helperText={errors?.name}
                  onChange={(e: any) => {
                    setSelectedSubAssembly({ ...selectedSubAssembly, name: e.target.value })
                  }}
                />
              </Grid2>
              <Grid2 size={{ xs: 12, sm: 6 }}>
                <TextField
                  size='small'
                  variant="outlined"
                  fullWidth
                  required
                  label="Serial No"
                  name="serial_no"
                  value={selectedSubAssembly?.serial_no}
                  error={!!errors?.serial_no}
                  helperText={errors?.serial_no}
                  onChange={(e: any) => {
                    setSelectedSubAssembly({ ...selectedSubAssembly, serial_no: e.target.value })
                  }}
                />
              </Grid2>
            </Grid2>
          </Grid2>
        </Grid2>
      </V2Panel>
      </Grid2>

      <Grid2 size={{ xs: 12, md: 6 }}>
      <V2Panel title="Machines" caption={`${selectedMachines.length} linked`} sx={{ mb: 0, height: '100%' }}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: selectedMachines.length ? 1.5 : 0 }}>
          {selectedMachines.map((map: any) => (
            <Box key={map} sx={{
              display: 'flex', alignItems: 'center', gap: 0.75, backgroundColor: v2Colors.surface2,
              border: `1px solid ${v2Colors.line}`, borderRadius: '20px', padding: '4px 6px 4px 12px',
              fontSize: '13px', fontWeight: 600,
            }}>
              {map}
              <Box component="button" type="button" onClick={() => {
                setRemoveMachineDialog({
                  dialog: true,
                  machineId: machines.find((mac: any) => mac.machine_name == map),
                  machineName: map
                })
              }} sx={{ border: 0, background: 'none', cursor: 'pointer', color: v2Colors.muted, display: 'flex', alignItems: 'center', p: 0, '&:hover': { color: v2Colors.primary } }}>
                <IoMdCloseCircle size={16} />
              </Box>
            </Box>
          ))}
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Button variant="outlined" size="small" startIcon={<Add />}
            onClick={() => {
              setTempSelectedMachineNames([])
              setMachineDialog(true)
            }}>
            Add Machine
          </Button>
          <AddNewIconButton title="Add new machine" onClick={() => navigate('/v2/machines', { state: { openCreate: true } })} />
        </Box>
      </V2Panel>
      </Grid2>

      <Grid2 size={{ xs: 12, md: 6 }}>
      <V2Panel title="Parts" caption={`${subAssemblyParts.filter((sap) => sap.sub_assembly_id == selectedSubAssembly.id).length} added`} sx={{ mb: 0, height: '100%' }}>
        {selectedMachines.length == 0 ? (
          <Typography sx={{ fontSize: '13px', color: v2Colors.muted, padding: '8px 0' }}>Add a machine above before adding parts</Typography>
        ) : <>
          {subAssemblyParts.map((sap, index) => {
            return sap.sub_assembly_id == selectedSubAssembly.id &&
              (<Box key={sap.id} sx={rowSx}>
                <FormControl fullWidth size="small">
                  <InputLabel id={`part-select-${sap.id}`}>Part</InputLabel>
                  <Select
                    size={'small'}
                    labelId={`part-select-${sap.id}`}
                    label="Part"
                    value={sap.part_id}
                    onChange={(e: any) => {
                      setSubAssemblyParts(
                        subAssemblyParts.map((sub) => {
                          return (sub.id == sap.id) ? {
                            id: sub.id,
                            sub_assembly_id: selectedSubAssembly.id,
                            name: selectedSubAssembly.name,
                            part_id: e.target.value,
                            part_name: parts.list.find((p) => p.id == e.target.value).part_name,
                            qty: sub.qty
                          } : sub
                        })
                      )
                    }}
                  >
                    {partsByMachines.list.map((part) => {
                      return <MenuItem key={part.id} value={part.id}>{part.part_code ? `${part.part_code} - ${part.part_name}` : part.part_name}</MenuItem>
                    })}
                  </Select>
                </FormControl>

                <TextField
                  size='small'
                  variant="outlined"
                  sx={{ width: 110, flex: 'none' }}
                  label="Qty"
                  value={sap.qty}
                  onChange={(e: any) => {
                    setSubAssemblyParts(
                      subAssemblyParts.map((sub) => {
                        return (sub.id == sap.id) ? {
                          id: sub.id,
                          sub_assembly_id: selectedSubAssembly.id,
                          name: selectedSubAssembly.name,
                          part_id: sub.part_id,
                          part_name: sub.part_name,
                          qty: e.target.value
                        } : sub
                      })
                    )
                  }}
                />
                <Box component="button" type="button" sx={iconActionSx} onClick={() => {
                  setSubAssemblyParts(subAssemblyParts.filter((sub) => sub.id != sap.id))
                }}>
                  <MdDeleteOutline />
                </Box>
              </Box>)
          })}
          <Button variant="outlined" size="small" startIcon={<Add />} sx={{ mt: subAssemblyParts.filter((sap) => sap.sub_assembly_id == selectedSubAssembly.id).length ? 0.5 : 0 }}
            onClick={() => {
              setSubAssemblyParts([...subAssemblyParts, { id: new Date().getTime(), sub_assembly_id: selectedSubAssembly.id, name: selectedSubAssembly.name, part_id: "", part_name: "", qty: 0 }])
            }}>
            Add New Part
          </Button>
        </>}
      </V2Panel>
      </Grid2>

      <Grid2 size={{ xs: 12, md: 6 }}>
      <V2Panel title="Boughtouts" caption={`${subAssemblyBoughtouts.filter((sab) => sab.sub_assembly_id == selectedSubAssembly.id).length} added`} sx={{ mb: 0, height: '100%' }}>
        {selectedMachines.length == 0 ? (
          <Typography sx={{ fontSize: '13px', color: v2Colors.muted, padding: '8px 0' }}>Add a machine above before adding boughtouts</Typography>
        ) : <>
          {subAssemblyBoughtouts.map((sab, index) => {
            return sab.sub_assembly_id == selectedSubAssembly.id &&
              (<Box key={sab.id} sx={rowSx}>
                <FormControl fullWidth size="small">
                  <InputLabel id={`bo-select-${sab.id}`}>Boughtout</InputLabel>
                  <Select
                    size={'small'}
                    labelId={`bo-select-${sab.id}`}
                    label="Boughtout"
                    value={sab.bought_out_id}
                    onChange={(e: any) => {
                      setSubAssemblyBoughtouts(
                        subAssemblyBoughtouts.map((sub) => {
                          return (sub.id == sab.id) ? {
                            id: sub.id,
                            sub_assembly_id: selectedSubAssembly.id,
                            name: selectedSubAssembly.name,
                            bought_out_id: e.target.value,
                            bought_out_name: boughtoutByMachines?.list?.find((b) => b.id == e.target.value).bought_out_name,
                            qty: sub.qty
                          } : sub
                        })
                      )
                    }}
                  >
                    {boughtoutByMachines?.list?.map((boughtout) => {
                      return <MenuItem key={boughtout.id} value={boughtout.id}>{boughtout.bought_out_name}</MenuItem>
                    })}
                  </Select>
                </FormControl>

                <TextField
                  size='small'
                  variant="outlined"
                  sx={{ width: 110, flex: 'none' }}
                  label="Qty"
                  value={sab.qty}
                  onChange={(e: any) => {
                    setSubAssemblyBoughtouts(
                      subAssemblyBoughtouts.map((sub) => {
                        return (sub.id == sab.id) ? {
                          id: sub.id,
                          sub_assembly_id: selectedSubAssembly.id,
                          name: selectedSubAssembly.name,
                          bought_out_id: sub.bought_out_id,
                          bought_out_name: sub.bought_out_name,
                          qty: e.target.value
                        } : sub
                      })
                    )
                  }}
                />
                <Box component="button" type="button" sx={iconActionSx} onClick={() => {
                  setSubAssemblyBoughtouts(subAssemblyBoughtouts.filter((sub) => sub.id != sab.id))
                }}>
                  <MdDeleteOutline />
                </Box>
              </Box>)
          })}
          <Button variant="outlined" size="small" startIcon={<Add />} sx={{ mt: subAssemblyBoughtouts.filter((sab) => sab.sub_assembly_id == selectedSubAssembly.id).length ? 0.5 : 0 }}
            onClick={() => {
              setSubAssemblyBoughtouts([...subAssemblyBoughtouts, { id: new Date().getTime(), sub_assembly_id: selectedSubAssembly.id, name: selectedSubAssembly.name, bought_out_id: "", bought_out_name: "", qty: 0 }])
            }}>
            Add New Boughtout
          </Button>
        </>}
      </V2Panel>
      </Grid2>

      <Grid2 size={{ xs: 12, md: 6 }}>
      <V2Panel title="Attachments" sx={{ mb: 0, height: '100%' }}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: subAssemblyFileNames.length ? 1.5 : 0 }}>
          {subAssemblyFileNames.map((file: any) => (
            <Box key={file} sx={{
              display: 'flex', alignItems: 'center', gap: 0.75, backgroundColor: v2Colors.surface2,
              border: `1px solid ${v2Colors.line}`, borderRadius: '20px', padding: '4px 6px 4px 12px',
              fontSize: '13px', fontWeight: 600,
            }}>
              {file}
              <Box component="button" type="button" onClick={() => {
                setSubAssemblyFiles(subAssemblyFiles.filter((f) => f.name != file))
                setSubAssemblyFileNames(subAssemblyFileNames.filter((f) => f != file))
              }} sx={{ border: 0, background: 'none', cursor: 'pointer', color: v2Colors.muted, display: 'flex', alignItems: 'center', p: 0, '&:hover': { color: v2Colors.primary } }}>
                <IoMdCloseCircle size={16} />
              </Box>
            </Box>
          ))}
        </Box>
        <Button
          size={'small'}
          component="label"
          role={undefined}
          variant="outlined"
          tabIndex={-1}
          startIcon={<Add />}
        >
          Upload files
          <VisuallyHiddenInput
            type="file"
            onChange={(event: any) => {
              event.preventDefault()
              const files: any = subAssemblyFiles
              const chosenFiles = Array.prototype.slice.call(event.target.files)
              chosenFiles.map((file) => {
                files.push(file)
              })
              setSubAssemblyFiles(files)
              setFileAdded(`${files.length} files added`)

              let fileNames = subAssemblyFileNames
              chosenFiles.map((f: any) => {
                fileNames.push(f.name)
              })
              setSubAssemblyFileNames(fileNames)
            }}
            multiple
          />
        </Button>
      </V2Panel>
      </Grid2>
      </Grid2>

      {/* Machine Drawer */}

      <V2Drawer
        open={showMachineDialog}
        onClose={() => {
          setMachineDialog(false)
          setTempSelectedMachineNames([])
        }}
        title="Select Machine"
        actions={<>
          <Button variant='text' onClick={() => {
            setMachineDialog(false)
            setTempSelectedMachineNames([])
          }} sx={{ color: v2Colors.primary }}>Cancel</Button>
          <Button variant="contained" color="secondary" disabled={tempSelectedMachineNames.length == 0}
            onClick={() => {
              setSelectedMachines([...selectedMachines, ...tempSelectedMachineNames])
              setTempSelectedMachineNames([])
              setMachineDialog(false)
            }}>
            {tempSelectedMachineNames.length > 0 ? `Add (${tempSelectedMachineNames.length})` : 'Add'}
          </Button>
        </>}
      >
        <List sx={{ bgcolor: 'background.paper' }}>
          {machines.map((value) => {
            if (selectedMachines.filter((f) => f == value.machine_name).length == 0) {
              const labelId = `checkbox-list-label-${value.id}`;
              const checked = tempSelectedMachineNames.includes(value.machine_name)
              return (
                <ListItem
                  key={value.id}
                  disablePadding
                  onClick={() => {
                    setTempSelectedMachineNames(checked
                      ? tempSelectedMachineNames.filter((name) => name !== value.machine_name)
                      : [...tempSelectedMachineNames, value.machine_name])
                  }}>
                  <ListItemButton role={undefined} dense>
                    <Checkbox edge="start" checked={checked} tabIndex={-1} disableRipple />
                    <ListItemText id={labelId} primary={value.machine_name} />
                  </ListItemButton>
                </ListItem>
              );
            }
          })}
        </List>
      </V2Drawer>

      {/* Remove Machine Dialog */}

      <Dialog
        maxWidth={'md'}
        open={removeMachineDialog.dialog}>
        <DialogTitle>Confirmation</DialogTitle>
        <DialogContent>
          Are you sure, do you want to remove {removeMachineDialog.machineName}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => {
            setRemoveMachineDialog({
              dialog: false,
              machineId: '',
              machineName: ''
            })
          }} sx={{ color: v2Colors.primary }}>No</Button>
          <Button onClick={() => {
            setSelectedMachines(selectedMachines.filter((mac: any) => mac != removeMachineDialog.machineName))
            setRemoveMachineDialog({
              dialog: false,
              machineId: '',
              machineName: ''
            })
          }} sx={{ color: v2Colors.primary }}>Yes</Button>
        </DialogActions>
      </Dialog>
    </V2PageShell>
  );
}
