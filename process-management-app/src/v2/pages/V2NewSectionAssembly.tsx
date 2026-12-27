import { useState } from 'react';
import { Box, Button, FormControl, FormHelperText, Grid2, InputLabel, MenuItem, Select, TextField, Typography } from '@mui/material';
import { useAppDispatch, useAppSelector } from '../../hooks/redux-hooks';
import { useEffect } from 'react';
import { Add } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import AddNewIconButton from '../../components/AddNewIconButton';
import { errorTextColor, VisuallyHiddenInput } from '../../constants';
import { createAttachment, fetchBoughtOutList, fetchMachineList, fetchPartsList } from '../../slices/machineSlice';
import DisplaySnackbar from '../../utils/DisplaySnackbar';
import { useSnackbar } from 'notistack';
import { MdDeleteOutline } from 'react-icons/md';
import { IoMdCloseCircle } from "react-icons/io";
import { checkAssemblyName, createSectionAssembly, fetchMainAssemblByMachine, fetchSubAssemblByMachine } from '../../slices/assemblySlice';
import V2PageShell from '../components/V2PageShell';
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

export default function V2NewSectionAssembly() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { enqueueSnackbar } = useSnackbar()

  const { machines, parts, boughtOuts } = useAppSelector(
    (state) => state.machine
  );

  const { machineSubAssemblies, machineMainAssemblies } = useAppSelector(
    (state) => state.assembly
  );

  // Section Assembly States Start
  const [sectionAssemblySub, setSectionAssemblySub] = useState<Array<{ id: number, section_assembly_id: number, sub_assembly_id: string, sub_assembly_name: string, qty: number }>>([])
  const [sectionAssemblyParts, setSectionAssemblyParts] = useState<Array<{ id: number, section_assembly_id: number, part_id: string, part_name: string, qty: number }>>([])
  const [sectionAssemblyBoughtouts, setSectionAssemblyBoughtouts] = useState<Array<{ id: number, section_assembly_id: number, bought_out_id: string, bought_out_name: string, qty: number }>>([])
  const [sectionAssemblyMain, setSectionAssemblyMain] = useState<Array<{ id: number, section_assembly_id: number, main_assembly_id: string, main_assembly_name: string, qty: number }>>([])

  const [selectedSectionAssembly, setSelectedSectionAssembly] = useState<{ id: number, name: string, serial_no: string, machine_id: string }>({ id: 0, name: '', serial_no: '', machine_id: '' });
  // Section Assembly States End

  const [errors, setErrors] = useState<any>();

  const [sectionAssemblyFiles, setSectionAssemblyFiles] = useState<Array<any>>([])
  const [sectionAssemblyFileNames, setSectionAssemblyFileNames] = useState<Array<string>>([])
  const [fileAdded, setFileAdded] = useState("")

  useEffect(() => {
    dispatch(fetchPartsList()).unwrap()
    dispatch(fetchBoughtOutList()).unwrap()
    dispatch(fetchMachineList())
  }, [dispatch])

  useEffect(() => {
    if (selectedSectionAssembly.machine_id && selectedSectionAssembly.machine_id.length > 0) {
      dispatch(fetchSubAssemblByMachine(selectedSectionAssembly.machine_id))
      dispatch(fetchMainAssemblByMachine(selectedSectionAssembly.machine_id))
    }
  }, [selectedSectionAssembly.machine_id])

  const validate = () => {
    const newError: any = {}
    if (!selectedSectionAssembly.name || selectedSectionAssembly.name.length == 0) {
      newError.name = 'Enter main assembly name'
    }
    if (!selectedSectionAssembly.serial_no || selectedSectionAssembly.serial_no.length == 0) {
      newError.serial_no = 'Enter serial no'
    }
    if (!selectedSectionAssembly.machine_id || selectedSectionAssembly.machine_id.length == 0) {
      newError.machine_id = 'Select machine'
    }
    return newError
  }
  const handleSubmit = () => {
    setErrors({})
    const validated = validate()

    if (Object.keys(validated).length == 0) {
      if (sectionAssemblyParts.filter((sap) => sap.section_assembly_id == selectedSectionAssembly.id).length == 0 &&
        sectionAssemblyBoughtouts.filter((sab) => sab.section_assembly_id == selectedSectionAssembly.id).length == 0 &&
        sectionAssemblySub.filter((sab) => sab.section_assembly_id == selectedSectionAssembly.id).length == 0 &&
        sectionAssemblyMain.filter((sab) => sab.section_assembly_id == selectedSectionAssembly.id).length == 0) {
        DisplaySnackbar('Part or Boughtout or Sub Assembly or Main Assembly is required', 'error', enqueueSnackbar)
      } else if (sectionAssemblyParts.filter((sap) => sap.section_assembly_id == selectedSectionAssembly.id)
        .filter((sap) => sap.part_id.length == 0).length > 0) {
        DisplaySnackbar('Select valid part', 'error', enqueueSnackbar)
      } else if (sectionAssemblyBoughtouts.filter((sap) => sap.section_assembly_id == selectedSectionAssembly.id)
        .filter((sab) => sab.bought_out_id.length == 0).length > 0) {
        DisplaySnackbar('Select valid boughtout', 'error', enqueueSnackbar)
      } else if (sectionAssemblySub.filter((sap) => sap.section_assembly_id == selectedSectionAssembly.id)
        .filter((sab) => sab.sub_assembly_id.length == 0).length > 0) {
        DisplaySnackbar('Select valid sub assembly', 'error', enqueueSnackbar)
      } else if (sectionAssemblyMain.filter((sap) => sap.section_assembly_id == selectedSectionAssembly.id)
        .filter((sab) => sab.main_assembly_id.length == 0).length > 0) {
        DisplaySnackbar('Select valid main assembly', 'error', enqueueSnackbar)
      } else {
        dispatch(checkAssemblyName({ checkName: selectedSectionAssembly.name, type: 'Section Assembly' })).unwrap()
          .then((res) => {
            if (res == 'Success') {
              let section_assembly: any = {
                section_assembly_name: selectedSectionAssembly.name,
                serial_no: selectedSectionAssembly.serial_no,
                machine_id: selectedSectionAssembly.machine_id
              }

              const sectionAssemblyDetails: any = []
              sectionAssemblyParts.filter((sap) => sap.section_assembly_id == selectedSectionAssembly.id).map((parts) => {
                sectionAssemblyDetails.push({
                  part_id: parts.part_id,
                  qty: parts.qty
                })
              })
              sectionAssemblyBoughtouts.filter((sap) => sap.section_assembly_id == selectedSectionAssembly.id).map((boughtouts) => {
                sectionAssemblyDetails.push({
                  bought_out_id: boughtouts.bought_out_id,
                  qty: boughtouts.qty
                })
              })
              sectionAssemblySub.filter((sap) => sap.section_assembly_id == selectedSectionAssembly.id).map((sub) => {
                sectionAssemblyDetails.push({
                  sub_assembly_id: sub.sub_assembly_id,
                  qty: sub.qty
                })
              })
              sectionAssemblyMain.filter((sap) => sap.section_assembly_id == selectedSectionAssembly.id).map((sub) => {
                sectionAssemblyDetails.push({
                  main_assembly_id: sub.main_assembly_id,
                  qty: sub.qty
                })
              })

              section_assembly = { ...section_assembly, section_assembly_detail: sectionAssemblyDetails }

              dispatch(createSectionAssembly(section_assembly)).unwrap().then((res) => {
                DisplaySnackbar(res.message, res.message.includes('success') ? "success" : "error", enqueueSnackbar)
                if (res.message.includes('success')) {
                  if (sectionAssemblyFiles.length > 0) {
                    DisplaySnackbar('Uploading attachments', "success", enqueueSnackbar)
                    uploadAttachments(res.id)
                  } else {
                    navigate(-1)
                  }
                }
              }).catch((err) => {
                DisplaySnackbar(err.message, 'error', enqueueSnackbar)
              })
            }
          })
      }
    } else {
      setErrors(validated)
    }
  }

  const uploadAttachments = (id: string) => {
    dispatch(createAttachment({
      files: sectionAssemblyFiles, type: 'section_assembly',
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

  return (
    <V2PageShell currentPage="assemblySettings">
      <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 2, pb: 2, mb: 3, borderBottom: `2px solid ${v2Colors.ink}` }}>
        <Box>
          <Typography sx={{ fontSize: '11px', letterSpacing: '.09em', textTransform: 'uppercase', color: v2Colors.faint, fontWeight: 600, mb: 0.5 }}>Assembly → Section Assembly</Typography>
          <Typography variant="h4" sx={{ fontSize: '25px' }}>New Section Assembly</Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button variant="outlined" onClick={() => navigate(-1)}>Cancel</Button>
          <Button variant="contained" color="secondary" onClick={() => handleSubmit()}>Save Section Assembly</Button>
        </Box>
      </Box>

      <Grid2 container spacing={3}>
      <Grid2 size={12}>
      <V2Panel title="Basic Details" sx={{ mb: 0 }}>
        <Grid2 container spacing={2}>
          <Grid2 size={{ xs: 12, sm: 6, md: 4 }}>
            <TextField
              size='small'
              variant="outlined"
              fullWidth
              required
              label="Section Assembly Name"
              name="section_assembly_name"
              value={selectedSectionAssembly?.name}
              error={!!errors?.name}
              helperText={errors?.name}
              onChange={(e: any) => {
                setSelectedSectionAssembly({ ...selectedSectionAssembly, name: e.target.value })
              }}
            />
          </Grid2>
          <Grid2 size={{ xs: 12, sm: 6, md: 4 }}>
            <TextField
              size='small'
              variant="outlined"
              fullWidth
              required
              helperText={errors?.serial_no}
              error={!!errors?.serial_no}
              label="Serial No"
              name="serial_no"
              value={selectedSectionAssembly?.serial_no}
              onChange={(e: any) => {
                setSelectedSectionAssembly({ ...selectedSectionAssembly, serial_no: e.target.value })
              }}
            />
          </Grid2>
          <Grid2 size={{ xs: 12, sm: 6, md: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
              <FormControl fullWidth size="small" error={!!errors?.machine_id}>
                <InputLabel id="role-select-label">Machine</InputLabel>
                <Select
                  size={'small'}
                  labelId="role-select-label"
                  id="role-select"
                  label="Machine"
                  value={selectedSectionAssembly.machine_id}
                  onChange={(e: any) => {
                    setSelectedSectionAssembly({ ...selectedSectionAssembly, machine_id: e.target.value })
                  }}
                >
                  {machines.map((machine) => {
                    return <MenuItem key={machine.id} value={machine.id}>{machine.machine_name}</MenuItem>
                  })}
                </Select>
                {errors?.machine_id ? <FormHelperText sx={{ color: errorTextColor }}>{errors?.machine_id}</FormHelperText> : <></>}
              </FormControl>
              <AddNewIconButton title="Add new machine" onClick={() => navigate('/v2/machines', { state: { openCreate: true } })} />
            </Box>
          </Grid2>
        </Grid2>
      </V2Panel>
      </Grid2>

      <Grid2 size={{ xs: 12, md: 6 }}>
      <V2Panel title="Parts" caption={`${sectionAssemblyParts.filter((sap) => sap.section_assembly_id == selectedSectionAssembly.id).length} added`} sx={{ mb: 0, height: '100%' }}>
        {sectionAssemblyParts.map((sap, index) => {
          return sap.section_assembly_id == selectedSectionAssembly.id &&
            (<Box key={sap.id} sx={rowSx}>
              <FormControl fullWidth size="small">
                <InputLabel id={`part-select-${sap.id}`}>Part</InputLabel>
                <Select
                  size={'small'}
                  labelId={`part-select-${sap.id}`}
                  label="Part"
                  value={sap.part_id}
                  onChange={(e: any) => {
                    setSectionAssemblyParts(
                      sectionAssemblyParts.map((sub) => {
                        return (sub.id == sap.id) ? {
                          id: sub.id,
                          section_assembly_id: selectedSectionAssembly.id,
                          part_id: e.target.value,
                          part_name: parts.list.find((p) => p.id == e.target.value).part_name,
                          qty: sub.qty
                        } : sub
                      })
                    )
                  }}
                >
                  {parts.list.map((part) => {
                    const partLabel = part.part_code ? `${part.part_code} - ${part.part_name}` : part.part_name
                    return part.id == sap.part_id ? <MenuItem key={part.id} value={part.id}>{partLabel}</MenuItem> :
                      sectionAssemblyParts.filter((maps) => maps.part_id == part.id).length == 0 &&
                      <MenuItem key={part.id} value={part.id}>{partLabel}</MenuItem>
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
                  setSectionAssemblyParts(
                    sectionAssemblyParts.map((sub) => {
                      return (sub.id == sap.id) ? {
                        id: sub.id,
                        section_assembly_id: selectedSectionAssembly.id,
                        part_id: sub.part_id,
                        part_name: sub.part_name,
                        qty: e.target.value
                      } : sub
                    })
                  )
                }}
              />
              <Box component="button" type="button" sx={iconActionSx} onClick={() => {
                setSectionAssemblyParts(sectionAssemblyParts.filter((map) => map.id != sap.id))
              }}>
                <MdDeleteOutline />
              </Box>
            </Box>)
        })}
        <Button variant="outlined" size="small" startIcon={<Add />} sx={{ mt: sectionAssemblyParts.filter((sap) => sap.section_assembly_id == selectedSectionAssembly.id).length ? 0.5 : 0 }}
          onClick={() => {
            setSectionAssemblyParts([...sectionAssemblyParts, { id: new Date().getTime(), section_assembly_id: selectedSectionAssembly.id, part_id: "", part_name: "", qty: 0 }])
          }}>
          Add New Part
        </Button>
      </V2Panel>
      </Grid2>

      <Grid2 size={{ xs: 12, md: 6 }}>
      <V2Panel title="Boughtouts" caption={`${sectionAssemblyBoughtouts.filter((sab) => sab.section_assembly_id == selectedSectionAssembly.id).length} added`} sx={{ mb: 0, height: '100%' }}>
        {sectionAssemblyBoughtouts.map((sab, index) => {
          return sab.section_assembly_id == selectedSectionAssembly.id &&
            (<Box key={sab.id} sx={rowSx}>
              <FormControl fullWidth size="small">
                <InputLabel id={`bo-select-${sab.id}`}>Boughtout</InputLabel>
                <Select
                  size={'small'}
                  labelId={`bo-select-${sab.id}`}
                  label="Boughtout"
                  value={sab.bought_out_id}
                  onChange={(e: any) => {
                    setSectionAssemblyBoughtouts(
                      sectionAssemblyBoughtouts.map((sub) => {
                        return (sub.id == sab.id) ? {
                          id: sub.id,
                          section_assembly_id: selectedSectionAssembly.id,
                          bought_out_id: e.target.value,
                          bought_out_name: boughtOuts.find((b) => b.id == e.target.value).bought_out_name,
                          qty: sub.qty
                        } : sub
                      })
                    )
                  }}
                >
                  {boughtOuts.map((bo) => {
                    return bo.id == sab.bought_out_id ? <MenuItem key={bo.id} value={bo.id}>{bo.bought_out_name}</MenuItem> :
                      sectionAssemblyBoughtouts.filter((mabs) => mabs.bought_out_id == bo.id).length == 0 &&
                      <MenuItem key={bo.id} value={bo.id}>{bo.bought_out_name}</MenuItem>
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
                  setSectionAssemblyBoughtouts(
                    sectionAssemblyBoughtouts.map((sub) => {
                      return (sub.id == sab.id) ? {
                        id: sub.id,
                        section_assembly_id: selectedSectionAssembly.id,
                        bought_out_id: sub.bought_out_id,
                        bought_out_name: sub.bought_out_name,
                        qty: e.target.value
                      } : sub
                    })
                  )
                }}
              />
              <Box component="button" type="button" sx={iconActionSx} onClick={() => {
                setSectionAssemblyBoughtouts(sectionAssemblyBoughtouts.filter((sap) => sap.id != sab.id))
              }}>
                <MdDeleteOutline />
              </Box>
            </Box>)
        })}
        <Button variant="outlined" size="small" startIcon={<Add />} sx={{ mt: sectionAssemblyBoughtouts.filter((sab) => sab.section_assembly_id == selectedSectionAssembly.id).length ? 0.5 : 0 }}
          onClick={() => {
            setSectionAssemblyBoughtouts([...sectionAssemblyBoughtouts, { id: new Date().getTime(), section_assembly_id: selectedSectionAssembly.id, bought_out_id: "", bought_out_name: "", qty: 0 }])
          }}>
          Add New Boughtout
        </Button>
      </V2Panel>
      </Grid2>

      <Grid2 size={{ xs: 12, md: 6 }}>
      <V2Panel title="Sub Assemblies" caption={`${sectionAssemblySub.filter((sab) => sab.section_assembly_id == selectedSectionAssembly.id).length} added`} sx={{ mb: 0, height: '100%' }}>
        {!selectedSectionAssembly.machine_id ? (
          <Typography sx={{ fontSize: '13px', color: v2Colors.muted, padding: '8px 0' }}>Select a machine above before adding sub assemblies</Typography>
        ) : <>
          {sectionAssemblySub.map((sab, index) => {
            return sab.section_assembly_id == selectedSectionAssembly.id &&
              (<Box key={sab.id} sx={rowSx}>
                <FormControl fullWidth size="small">
                  <InputLabel id={`sa-select-${sab.id}`}>Sub Assembly</InputLabel>
                  <Select
                    size={'small'}
                    labelId={`sa-select-${sab.id}`}
                    label="Sub Assembly"
                    value={sab.sub_assembly_id}
                    onChange={(e: any) => {
                      setSectionAssemblySub(
                        sectionAssemblySub.map((sub) => {
                          return (sub.id == sab.id) ? {
                            id: sub.id,
                            section_assembly_id: selectedSectionAssembly.id,
                            sub_assembly_id: e.target.value,
                            sub_assembly_name: machineSubAssemblies.find((b) => b.sub_assembly_id == e.target.value).sub_assembly_name,
                            qty: sub.qty
                          } : sub
                        })
                      )
                    }}
                  >
                    {machineSubAssemblies.map((bo: any) => {
                      return bo.sub_assembly_id == sab.sub_assembly_id ? <MenuItem key={bo.sub_assembly_id} value={bo.sub_assembly_id}>{bo.sub_assembly_name}</MenuItem> :
                        sectionAssemblySub.filter((mabs: any) => mabs.sub_assembly_id == bo.sub_assembly_id).length == 0 &&
                        <MenuItem key={bo.sub_assembly_id} value={bo.sub_assembly_id}>{bo.sub_assembly_name}</MenuItem>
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
                    setSectionAssemblySub(
                      sectionAssemblySub.map((sub) => {
                        return (sub.id == sab.id) ? {
                          id: sub.id,
                          section_assembly_id: selectedSectionAssembly.id,
                          sub_assembly_id: sub.sub_assembly_id,
                          sub_assembly_name: sub.sub_assembly_name,
                          qty: e.target.value
                        } : sub
                      })
                    )
                  }}
                />
                <Box component="button" type="button" sx={iconActionSx} onClick={() => {
                  setSectionAssemblySub(sectionAssemblySub.filter((sap) => sap.id != sab.id))
                }}>
                  <MdDeleteOutline />
                </Box>
              </Box>)
          })}
          <Button variant="outlined" size="small" startIcon={<Add />} sx={{ mt: sectionAssemblySub.filter((sab) => sab.section_assembly_id == selectedSectionAssembly.id).length ? 0.5 : 0 }}
            onClick={() => {
              setSectionAssemblySub([...sectionAssemblySub, { id: new Date().getTime(), section_assembly_id: selectedSectionAssembly.id, sub_assembly_id: "", sub_assembly_name: "", qty: 0 }])
            }}>
            Add New Sub Assembly
          </Button>
        </>}
      </V2Panel>
      </Grid2>

      <Grid2 size={{ xs: 12, md: 6 }}>
      <V2Panel title="Main Assemblies" caption={`${sectionAssemblyMain.filter((sab) => sab.section_assembly_id == selectedSectionAssembly.id).length} added`} sx={{ mb: 0, height: '100%' }}>
        {!selectedSectionAssembly.machine_id ? (
          <Typography sx={{ fontSize: '13px', color: v2Colors.muted, padding: '8px 0' }}>Select a machine above before adding main assemblies</Typography>
        ) : <>
          {sectionAssemblyMain.map((sab, index) => {
            return sab.section_assembly_id == selectedSectionAssembly.id &&
              (<Box key={sab.id} sx={rowSx}>
                <FormControl fullWidth size="small">
                  <InputLabel id={`ma-select-${sab.id}`}>Main Assembly</InputLabel>
                  <Select
                    size={'small'}
                    labelId={`ma-select-${sab.id}`}
                    label="Main Assembly"
                    value={sab.main_assembly_id}
                    onChange={(e: any) => {
                      setSectionAssemblyMain(
                        sectionAssemblyMain.map((sub) => {
                          return (sub.id == sab.id) ? {
                            id: sub.id,
                            section_assembly_id: selectedSectionAssembly.id,
                            main_assembly_id: e.target.value,
                            main_assembly_name: machineMainAssemblies.find((b) => b.id == e.target.value).main_assembly_name,
                            qty: sub.qty
                          } : sub
                        })
                      )
                    }}
                  >
                    {machineMainAssemblies.map((bo: any) => {
                      return bo.id == sab.main_assembly_id ? <MenuItem key={bo.id} value={bo.id}>{bo.main_assembly_name}</MenuItem> :
                        sectionAssemblyMain.filter((mabs: any) => mabs.main_assembly_id == bo.id).length == 0 &&
                        <MenuItem key={bo.id} value={bo.id}>{bo.main_assembly_name}</MenuItem>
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
                    setSectionAssemblyMain(
                      sectionAssemblyMain.map((sub) => {
                        return (sub.id == sab.id) ? {
                          id: sub.id,
                          section_assembly_id: selectedSectionAssembly.id,
                          main_assembly_id: sub.main_assembly_id,
                          main_assembly_name: sub.main_assembly_name,
                          qty: e.target.value
                        } : sub
                      })
                    )
                  }}
                />
                <Box component="button" type="button" sx={iconActionSx} onClick={() => {
                  setSectionAssemblyMain(sectionAssemblyMain.filter((sap) => sap.id != sab.id))
                }}>
                  <MdDeleteOutline />
                </Box>
              </Box>)
          })}
          <Button variant="outlined" size="small" startIcon={<Add />} sx={{ mt: sectionAssemblyMain.filter((sab) => sab.section_assembly_id == selectedSectionAssembly.id).length ? 0.5 : 0 }}
            onClick={() => {
              setSectionAssemblyMain([...sectionAssemblyMain, { id: new Date().getTime(), section_assembly_id: selectedSectionAssembly.id, main_assembly_id: "", main_assembly_name: "", qty: 0 }])
            }}>
            Add New Main Assembly
          </Button>
        </>}
      </V2Panel>
      </Grid2>

      <Grid2 size={12}>
      <V2Panel title="Attachments" sx={{ mb: 0 }}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: sectionAssemblyFileNames.length ? 1.5 : 0 }}>
          {sectionAssemblyFileNames.map((file: any) => (
            <Box key={file} sx={{
              display: 'flex', alignItems: 'center', gap: 0.75, backgroundColor: v2Colors.surface2,
              border: `1px solid ${v2Colors.line}`, borderRadius: '20px', padding: '4px 6px 4px 12px',
              fontSize: '13px', fontWeight: 600,
            }}>
              {file}
              <Box component="button" type="button" onClick={() => {
                setSectionAssemblyFiles(sectionAssemblyFiles.filter((f) => f.name != file))
                setSectionAssemblyFileNames(sectionAssemblyFileNames.filter((f) => f != file))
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
              const files: any = sectionAssemblyFiles
              const chosenFiles = Array.prototype.slice.call(event.target.files)
              chosenFiles.map((file) => {
                files.push(file)
              })
              setSectionAssemblyFiles(files)
              setFileAdded(`${files.length} files added`)

              let fileNames = sectionAssemblyFileNames
              chosenFiles.map((f: any) => {
                fileNames.push(f.name)
              })
              setSectionAssemblyFileNames(fileNames)
            }}
            multiple
          />
        </Button>
      </V2Panel>
      </Grid2>
      </Grid2>
    </V2PageShell>
  );
}
