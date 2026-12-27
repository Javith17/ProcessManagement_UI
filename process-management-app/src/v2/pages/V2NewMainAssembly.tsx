import { useRef, useState } from 'react';
import { Box, Button, Card, FormControl, FormHelperText, Grid2, InputLabel, MenuItem, Select, SelectChangeEvent, TextField, Typography } from '@mui/material';
import { useAppDispatch, useAppSelector } from '../../hooks/redux-hooks';
import { useEffect } from 'react';
import { Add } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import AddNewIconButton from '../../components/AddNewIconButton';
import { errorTextColor, VisuallyHiddenInput } from '../../constants';
import { createAttachment, createImage, fetchBoughtOutList, fetchMachineList, fetchPartsList } from '../../slices/machineSlice';
import DisplaySnackbar from '../../utils/DisplaySnackbar';
import { useSnackbar } from 'notistack';
import { MdDeleteOutline } from 'react-icons/md';
import { IoMdCloseCircle } from "react-icons/io";
import { checkAssemblyName, createMainAssembly, fetchSubAssemblByMachine } from '../../slices/assemblySlice';
import { FcAddImage } from "react-icons/fc";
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

export default function V2NewMainAssembly() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { enqueueSnackbar } = useSnackbar()

  const { machines, parts, boughtOuts } = useAppSelector(
    (state) => state.machine
  );

  const { machineSubAssemblies } = useAppSelector(
    (state) => state.assembly
  )

  // Main Assembly States Start
  const [mainAssemblySub, setMainAssemblySub] = useState<Array<{ id: number, main_assembly_id: number, sub_assembly_id: string, sub_assembly_name: string, qty: number }>>([])
  const [mainAssemblyParts, setMainAssemblyParts] = useState<Array<{ id: number, main_assembly_id: number, part_id: string, part_name: string, qty: number }>>([])
  const [mainAssemblyBoughtouts, setMainAssemblyBoughtouts] = useState<Array<{ id: number, main_assembly_id: number, bought_out_id: string, bought_out_name: string, qty: number }>>([])

  const [selectedMainAssembly, setSelectedMainAssembly] = useState<{ id: number, name: string, serial_no: string, machine_id: string }>({ id: 0, name: '', serial_no: '', machine_id: '' });
  // Main Assembly States End

  const [errors, setErrors] = useState<any>();

  const [mainAssemblyFiles, setMainAssemblyFiles] = useState<Array<any>>([])
  const [mainAssemblyFileNames, setMainAssemblyFileNames] = useState<Array<string>>([])
  const [fileAdded, setFileAdded] = useState("")
  const [mainAssemblyImage, setMainAssemblyImage] = useState<any>()
  const [mainAssemblyImageName, setMainAssemblyImageName] = useState<string>()

  useEffect(() => {
    dispatch(fetchPartsList()).unwrap()
    dispatch(fetchBoughtOutList()).unwrap()
    dispatch(fetchMachineList())
  }, [dispatch])

  useEffect(() => {
    dispatch(fetchSubAssemblByMachine(selectedMainAssembly.machine_id))
  }, [selectedMainAssembly.machine_id])

  const validate = () => {
    const newError: any = {}
    if (!selectedMainAssembly.name || selectedMainAssembly.name.length == 0) {
      newError.name = 'Enter main assembly name'
    }
    if (!selectedMainAssembly.serial_no || selectedMainAssembly.serial_no.length == 0) {
      newError.serial_no = 'Enter serial no'
    }
    if (!selectedMainAssembly.machine_id || selectedMainAssembly.machine_id.length == 0) {
      newError.machine_id = 'Select machine'
    }
    return newError
  }
  const handleSubmit = () => {
    setErrors({})
    const validated = validate()

    if (Object.keys(validated).length == 0) {
      if (mainAssemblyParts.filter((sap) => sap.main_assembly_id == selectedMainAssembly.id).length == 0 &&
        mainAssemblyBoughtouts.filter((sab) => sab.main_assembly_id == selectedMainAssembly.id).length == 0 &&
        mainAssemblySub.filter((sab) => sab.main_assembly_id == selectedMainAssembly.id).length == 0) {
        DisplaySnackbar('Part or Boughtout or Sub Assembly is required', 'error', enqueueSnackbar)
      } else if (mainAssemblyParts.filter((sap) => sap.main_assembly_id == selectedMainAssembly.id)
        .filter((sap) => sap.part_id.length == 0).length > 0) {
        DisplaySnackbar('Select valid part', 'error', enqueueSnackbar)
      } else if (mainAssemblyBoughtouts.filter((sap) => sap.main_assembly_id == selectedMainAssembly.id)
        .filter((sab) => sab.bought_out_id.length == 0).length > 0) {
        DisplaySnackbar('Select valid boughtout', 'error', enqueueSnackbar)
      } else if (mainAssemblySub.filter((sap) => sap.main_assembly_id == selectedMainAssembly.id)
        .filter((sab) => sab.sub_assembly_id.length == 0).length > 0) {
        DisplaySnackbar('Select valid sub assembly', 'error', enqueueSnackbar)
      } else {
        dispatch(checkAssemblyName({ checkName: selectedMainAssembly.name, type: 'Main Assembly' })).unwrap()
          .then((res) => {
            if (res == 'Success') {
              let main_assembly: any = {
                main_assembly_name: selectedMainAssembly.name,
                serial_no: selectedMainAssembly.serial_no,
                machine_id: selectedMainAssembly.machine_id
              }

              const mainAssemblyDetails: any = []
              mainAssemblyParts.filter((sap) => sap.main_assembly_id == selectedMainAssembly.id).map((parts) => {
                mainAssemblyDetails.push({
                  part_id: parts.part_id,
                  qty: parts.qty
                })
              })
              mainAssemblyBoughtouts.filter((sap) => sap.main_assembly_id == selectedMainAssembly.id).map((boughtouts) => {
                mainAssemblyDetails.push({
                  bought_out_id: boughtouts.bought_out_id,
                  qty: boughtouts.qty
                })
              })
              mainAssemblySub.filter((sap) => sap.main_assembly_id == selectedMainAssembly.id).map((sub) => {
                mainAssemblyDetails.push({
                  sub_assembly_id: sub.sub_assembly_id,
                  qty: sub.qty
                })
              })

              main_assembly = { ...main_assembly, main_assembly_detail: mainAssemblyDetails }

              dispatch(createMainAssembly(main_assembly)).unwrap().then((res) => {
                DisplaySnackbar(res.message, res.message.includes('success') ? "success" : "error", enqueueSnackbar)
                if (res.message.includes('success')) {
                  if (mainAssemblyImage) {
                    uploadImage(res.id)
                  }
                  if (mainAssemblyFiles.length > 0) {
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

  const uploadImage = (id: string) => {
    dispatch(createImage({
      files: [mainAssemblyImage], type: 'main_assembly', type_id: id, image_name: mainAssemblyImageName
    }))
  }

  const uploadAttachments = (id: string) => {
    dispatch(createAttachment({
      files: mainAssemblyFiles, type: 'main_assembly',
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
      setMainAssemblyImage(file)
      setMainAssemblyImageName(file.name)
    }
  };

  return (
    <V2PageShell currentPage="assemblySettings">
      <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 2, pb: 2, mb: 3, borderBottom: `2px solid ${v2Colors.ink}` }}>
        <Box>
          <Typography sx={{ fontSize: '11px', letterSpacing: '.09em', textTransform: 'uppercase', color: v2Colors.faint, fontWeight: 600, mb: 0.5 }}>Assembly → Main Assembly</Typography>
          <Typography variant="h4" sx={{ fontSize: '25px' }}>New Main Assembly</Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button variant="outlined" onClick={() => navigate(-1)}>Cancel</Button>
          <Button variant="contained" color="secondary" onClick={() => handleSubmit()}>Save Main Assembly</Button>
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
                  {mainAssemblyImage ? <img src={URL.createObjectURL(mainAssemblyImage)} style={{ height: '96px', width: '96px', objectFit: 'cover' }}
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
              <Grid2 size={{ xs: 12, sm: 6, md: 4 }}>
                <TextField
                  size='small'
                  variant="outlined"
                  fullWidth
                  required
                  label="Main Assembly Name"
                  name="main_assembly_name"
                  value={selectedMainAssembly?.name}
                  error={!!errors?.name}
                  helperText={errors?.name}
                  onChange={(e: any) => {
                    setSelectedMainAssembly({ ...selectedMainAssembly, name: e.target.value })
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
                  value={selectedMainAssembly?.serial_no}
                  onChange={(e: any) => {
                    setSelectedMainAssembly({ ...selectedMainAssembly, serial_no: e.target.value })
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
                      value={selectedMainAssembly.machine_id}
                      onChange={(e: any) => {
                        setSelectedMainAssembly({ ...selectedMainAssembly, machine_id: e.target.value })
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
          </Grid2>
        </Grid2>
      </V2Panel>
      </Grid2>

      <Grid2 size={{ xs: 12, md: 6 }}>
      <V2Panel title="Parts" caption={`${mainAssemblyParts.filter((sap) => sap.main_assembly_id == selectedMainAssembly.id).length} added`} sx={{ mb: 0, height: '100%' }}>
        {mainAssemblyParts.map((sap, index) => {
          return sap.main_assembly_id == selectedMainAssembly.id &&
            (<Box key={sap.id} sx={rowSx}>
              <FormControl fullWidth size="small">
                <InputLabel id={`part-select-${sap.id}`}>Part</InputLabel>
                <Select
                  size={'small'}
                  labelId={`part-select-${sap.id}`}
                  label="Part"
                  value={sap.part_id}
                  onChange={(e: any) => {
                    setMainAssemblyParts(
                      mainAssemblyParts.map((sub) => {
                        return (sub.id == sap.id) ? {
                          id: sub.id,
                          main_assembly_id: selectedMainAssembly.id,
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
                      mainAssemblyParts.filter((maps) => maps.part_id == part.id).length == 0 &&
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
                  setMainAssemblyParts(
                    mainAssemblyParts.map((sub) => {
                      return (sub.id == sap.id) ? {
                        id: sub.id,
                        main_assembly_id: selectedMainAssembly.id,
                        part_id: sub.part_id,
                        part_name: sub.part_name,
                        qty: e.target.value
                      } : sub
                    })
                  )
                }}
              />
              <Box component="button" type="button" sx={iconActionSx} onClick={() => {
                setMainAssemblyParts(mainAssemblyParts.filter((map) => map.id != sap.id))
              }}>
                <MdDeleteOutline />
              </Box>
            </Box>)
        })}
        <Button variant="outlined" size="small" startIcon={<Add />} sx={{ mt: mainAssemblyParts.filter((sap) => sap.main_assembly_id == selectedMainAssembly.id).length ? 0.5 : 0 }}
          onClick={() => {
            setMainAssemblyParts([...mainAssemblyParts, { id: new Date().getTime(), main_assembly_id: selectedMainAssembly.id, part_id: "", part_name: "", qty: 0 }])
          }}>
          Add New Part
        </Button>
      </V2Panel>
      </Grid2>

      <Grid2 size={{ xs: 12, md: 6 }}>
      <V2Panel title="Boughtouts" caption={`${mainAssemblyBoughtouts.filter((sab) => sab.main_assembly_id == selectedMainAssembly.id).length} added`} sx={{ mb: 0, height: '100%' }}>
        {mainAssemblyBoughtouts.map((sab, index) => {
          return sab.main_assembly_id == selectedMainAssembly.id &&
            (<Box key={sab.id} sx={rowSx}>
              <FormControl fullWidth size="small">
                <InputLabel id={`bo-select-${sab.id}`}>Boughtout</InputLabel>
                <Select
                  size={'small'}
                  labelId={`bo-select-${sab.id}`}
                  label="Boughtout"
                  value={sab.bought_out_id}
                  onChange={(e: any) => {
                    setMainAssemblyBoughtouts(
                      mainAssemblyBoughtouts.map((sub) => {
                        return (sub.id == sab.id) ? {
                          id: sub.id,
                          main_assembly_id: selectedMainAssembly.id,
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
                      mainAssemblyBoughtouts.filter((mabs) => mabs.bought_out_id == bo.id).length == 0 &&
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
                  setMainAssemblyBoughtouts(
                    mainAssemblyBoughtouts.map((sub) => {
                      return (sub.id == sab.id) ? {
                        id: sub.id,
                        main_assembly_id: selectedMainAssembly.id,
                        bought_out_id: sub.bought_out_id,
                        bought_out_name: sub.bought_out_name,
                        qty: e.target.value
                      } : sub
                    })
                  )
                }}
              />
              <Box component="button" type="button" sx={iconActionSx} onClick={() => {
                setMainAssemblyBoughtouts(mainAssemblyBoughtouts.filter((sap) => sap.id != sab.id))
              }}>
                <MdDeleteOutline />
              </Box>
            </Box>)
        })}
        <Button variant="outlined" size="small" startIcon={<Add />} sx={{ mt: mainAssemblyBoughtouts.filter((sab) => sab.main_assembly_id == selectedMainAssembly.id).length ? 0.5 : 0 }}
          onClick={() => {
            setMainAssemblyBoughtouts([...mainAssemblyBoughtouts, { id: new Date().getTime(), main_assembly_id: selectedMainAssembly.id, bought_out_id: "", bought_out_name: "", qty: 0 }])
          }}>
          Add New Boughtout
        </Button>
      </V2Panel>
      </Grid2>

      <Grid2 size={{ xs: 12, md: 6 }}>
      <V2Panel title="Sub Assemblies" caption={`${mainAssemblySub.filter((sab) => sab.main_assembly_id == selectedMainAssembly.id).length} added`} sx={{ mb: 0, height: '100%' }}>
        {!selectedMainAssembly.machine_id ? (
          <Typography sx={{ fontSize: '13px', color: v2Colors.muted, padding: '8px 0' }}>Select a machine above before adding sub assemblies</Typography>
        ) : <>
          {mainAssemblySub.map((sab, index) => {
            return sab.main_assembly_id == selectedMainAssembly.id &&
              (<Box key={sab.id} sx={rowSx}>
                <FormControl fullWidth size="small">
                  <InputLabel id={`sa-select-${sab.id}`}>Sub Assembly</InputLabel>
                  <Select
                    size={'small'}
                    labelId={`sa-select-${sab.id}`}
                    label="Sub Assembly"
                    value={sab.sub_assembly_id}
                    onChange={(e: any) => {
                      setMainAssemblySub(
                        mainAssemblySub.map((sub) => {
                          return (sub.id == sab.id) ? {
                            id: sub.id,
                            main_assembly_id: selectedMainAssembly.id,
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
                        mainAssemblySub.filter((mabs: any) => mabs.sub_assembly_id == bo.sub_assembly_id).length == 0 &&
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
                    setMainAssemblySub(
                      mainAssemblySub.map((sub) => {
                        return (sub.id == sab.id) ? {
                          id: sub.id,
                          main_assembly_id: selectedMainAssembly.id,
                          sub_assembly_id: sub.sub_assembly_id,
                          sub_assembly_name: sub.sub_assembly_name,
                          qty: e.target.value
                        } : sub
                      })
                    )
                  }}
                />
                <Box component="button" type="button" sx={iconActionSx} onClick={() => {
                  setMainAssemblySub(mainAssemblySub.filter((sap) => sap.id != sab.id))
                }}>
                  <MdDeleteOutline />
                </Box>
              </Box>)
          })}
          <Button variant="outlined" size="small" startIcon={<Add />} sx={{ mt: mainAssemblySub.filter((sab) => sab.main_assembly_id == selectedMainAssembly.id).length ? 0.5 : 0 }}
            onClick={() => {
              setMainAssemblySub([...mainAssemblySub, { id: new Date().getTime(), main_assembly_id: selectedMainAssembly.id, sub_assembly_id: "", sub_assembly_name: "", qty: 0 }])
            }}>
            Add New Sub Assembly
          </Button>
        </>}
      </V2Panel>
      </Grid2>

      <Grid2 size={{ xs: 12, md: 6 }}>
      <V2Panel title="Attachments" sx={{ mb: 0, height: '100%' }}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: mainAssemblyFileNames.length ? 1.5 : 0 }}>
          {mainAssemblyFileNames.map((file: any) => (
            <Box key={file} sx={{
              display: 'flex', alignItems: 'center', gap: 0.75, backgroundColor: v2Colors.surface2,
              border: `1px solid ${v2Colors.line}`, borderRadius: '20px', padding: '4px 6px 4px 12px',
              fontSize: '13px', fontWeight: 600,
            }}>
              {file}
              <Box component="button" type="button" onClick={() => {
                setMainAssemblyFiles(mainAssemblyFiles.filter((f) => f.name != file))
                setMainAssemblyFileNames(mainAssemblyFileNames.filter((f) => f != file))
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
              const files: any = mainAssemblyFiles
              const chosenFiles = Array.prototype.slice.call(event.target.files)
              chosenFiles.map((file) => {
                files.push(file)
              })
              setMainAssemblyFiles(files)
              setFileAdded(`${files.length} files added`)

              let fileNames = mainAssemblyFileNames
              chosenFiles.map((f: any) => {
                fileNames.push(f.name)
              })
              setMainAssemblyFileNames(fileNames)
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
