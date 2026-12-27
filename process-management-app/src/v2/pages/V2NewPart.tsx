import { useRef, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../hooks/redux-hooks';
import { useEffect } from 'react';
import { fetchProcessList, fetchVendors } from '../../slices/adminSlice';
import AddNewIconButton from '../../components/AddNewIconButton';
import { TextField, Button, Grid2, Box, FormControl, InputLabel, Select, MenuItem, OutlinedInput, Checkbox, ListItemText, SelectChangeEvent, Card, Dialog, List, ListItem, ListItemButton, DialogTitle, DialogActions, DialogContent, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import Chip from '@mui/material/Chip';
import { Add, Save } from '@mui/icons-material';
import { createAttachment, createImage, createPart, fetchMachineList } from '../../slices/machineSlice';
import { useSnackbar } from 'notistack';
import DisplaySnackbar from '../../utils/DisplaySnackbar';
import { MdOutlineEdit } from 'react-icons/md';
import { MdDeleteOutline } from "react-icons/md";
import { VisuallyHiddenInput } from '../../constants';
import { IoMdCloseCircle } from "react-icons/io";
import { FcAddImage } from "react-icons/fc";
import V2PageShell from '../components/V2PageShell';
import V2Drawer from '../components/V2Drawer';
import V2Panel from '../components/V2Panel';
import { v2Colors, v2Fonts } from '../theme';

const iconActionSx = {
  width: 26, height: 26, borderRadius: '4px', border: `1px solid ${v2Colors.line}`,
  backgroundColor: v2Colors.surface, color: v2Colors.muted, cursor: 'pointer',
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
};

export default function V2NewPart() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { enqueueSnackbar } = useSnackbar()

  const { processList, vendors } = useAppSelector(
    (state) => state.admin
  );
  const { machines } = useAppSelector(
    (state) => state.machine
  );

  const [partProcess, setPartProcess] = useState<Array<{ id: string, name: string }>>([])
  const [partVendor, setPartVendor] = useState<Array<{ process_id: string, vendor_id: string, vendor_name: string, cost: string, delivery_time: number }>>([]);
  const [selectedProcess, setSelectedProcess] = useState("")
  const [selectedProcessName, setSelectedProcessName] = useState("")
  const [selectedVendor, setSelectedVendor] = useState({
    vendor_id: "",
    vendor_name: "",
    delivery_cost: "",
    delivery_time: 0
  })
  const [showProcessDialog, setShowProcessDialog] = useState(false)
  const [tempSelectedProcessIds, setTempSelectedProcessIds] = useState<Array<string>>([])
  const [showVendorDialog, setShowVendorDialog] = useState(false)
  const [editVendor, setEditVendor] = useState(false)
  const [selectedMachines, setSelectedMachines] = useState<Array<any>>([])
  const [selectedType, setSelectedType] = useState<Array<any>>([])
  const [selectedProcessPartId, setSelectedProcessPartId] = useState("")

  const [formData, setFormData] = useState({
    name: '',
    part_code: '',
    minimum_stock_qty: '',
    available_qty: '',
    category: ''
  });
  const [errors, setErrors] = useState<any>();

  const [partFiles, setPartFiles] = useState<Array<any>>([])
  const [partFileNames, setPartFileNames] = useState<Array<string>>([])
  const [fileAdded, setFileAdded] = useState("")
  const [showMachineDialog, setMachineDialog] = useState(false)
  const [tempSelectedMachineNames, setTempSelectedMachineNames] = useState<Array<string>>([])
  const [removeMachineDialog, setRemoveMachineDialog] = useState({
    dialog: false,
    machineId: '',
    machineName: ''
  })
  const [partImage, setPartImage] = useState<any>()
  const [partImageName, setPartImageName] = useState<string>()

  const handleMultiProcessChange = (event: SelectChangeEvent<typeof selectedType>) => {
    // const {
    //   target: { value },
    // } = event;
    // setFormData({ ...formData, category: event.target.name == 'isMachine' ? 'machine' : event.target.name == 'isSpares' ? 'spare' : 'spm' });
    const {
      target: { value },
    } = event;
    setSelectedType(
      typeof value === 'string' ? value.split(',') : value,
    );
  };

  const handleMultiMachineChange = (event: SelectChangeEvent<typeof selectedMachines>) => {
    const {
      target: { value },
    } = event;
    setSelectedMachines(
      typeof value === 'string' ? value.split(',') : value,
    );
  };

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  useEffect(() => {
    dispatch(fetchProcessList()).unwrap()
    dispatch(fetchMachineList())
  }, [dispatch])

  const validate = () => {
    const newErrors: any = {};

    if (!formData.name) newErrors.name = 'Name is required';
    if (!formData.minimum_stock_qty) newErrors.minimum_stock_qty = 'Minimum stock quantity required';
    if (!formData.available_qty) newErrors.available_qty = 'Available quantity is required';
    if (selectedType.length == 0) newErrors.category = 'Category is required';

    return newErrors;
  };

  const handleSubmit = (e: any) => {

    const validationErrors = validate();

    if (Object.keys(validationErrors).length === 0) {
      if (selectedType.length == 0) {
        DisplaySnackbar('Category is required', 'error', enqueueSnackbar)
      } else if (partProcess.length == 0) {
        DisplaySnackbar('Process is required', 'error', enqueueSnackbar)
      } else {
        const createPartObj: any = {}
        createPartObj.part_name = formData.name
        createPartObj.part_code = formData.part_code
        createPartObj.minimum_stock_qty = formData.minimum_stock_qty
        createPartObj.available_qty = formData.available_qty
        createPartObj.is_machine = selectedType.includes('Machine')
        createPartObj.is_spare = selectedType.includes('Spares')
        createPartObj.is_spm = selectedType.includes('SPM')

        createPartObj.machines = selectedMachines.map((machine: any) => machines.find((m: any) => m.machine_name == machine).id)

        const process_list: any = []
        partProcess.forEach((process) => {
          const processObj: any = {}
          processObj.process_id = process.id
          processObj.process_cost = "0"
          const vendorDeliveryTimes = partVendor.filter((f) => f.process_id == process.id).map((m) => m.delivery_time)
          processObj.process_time = vendorDeliveryTimes.length > 0 ? Math.min(...vendorDeliveryTimes) : 0

          const partVendors: any = []

          partVendor.forEach((vendor) => {
            const processVendorObj: any = {}
            if (vendor.process_id == process.id) {
              processVendorObj.vendor_id = vendor.vendor_id
              processVendorObj.part_process_vendor_price = vendor.cost
              processVendorObj.part_process_vendor_delivery_time = vendor.delivery_time
              partVendors.push(processVendorObj)
            }
          })
          processObj.part_process_vendor_list = partVendors
          process_list.push(processObj)
        })
        createPartObj.part_process_list = process_list

        dispatch(createPart(createPartObj)).unwrap().then((res) => {
          DisplaySnackbar(res.message, res.message.includes('success') ? 'success' : 'error', enqueueSnackbar)
          if (res.message.includes('success')) {
            if (partImage){
              uploadImage(res.id)
            }
            if (partFiles.length > 0) {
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
    } else {
      setErrors(validationErrors);
    }
  };

  const uploadImage = (id: string) => {
    dispatch(createImage({
      files: [partImage], type: 'part', type_id: id, image_name: partImageName
    }))
  }
  const uploadAttachments = (id: string) => {
    dispatch(createAttachment({
      files: partFiles, type: 'part',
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

  const handleVendorSubmit = () => {
    const newErrors: any = {}
    if (!selectedVendor.vendor_name) newErrors.vendor_name = 'Select vendor'
    if (!selectedVendor.delivery_cost) newErrors.delivery_cost = 'Enter delivery cost'
    if (!selectedVendor.delivery_time) newErrors.delivery_time = 'Enter delivery time'

    if (Object.keys(newErrors).length == 0) {
      if (editVendor) {
        setPartVendor(
          partVendor.map((vendors) => {
            return (vendors.vendor_id == selectedVendor.vendor_id && vendors.process_id == selectedProcess) ? {
              process_id: selectedProcess,
              vendor_id: selectedVendor.vendor_id,
              vendor_name: selectedVendor.vendor_name,
              cost: selectedVendor.delivery_cost,
              delivery_time: selectedVendor.delivery_time
            } : vendors
          })
        )
        setEditVendor(false)
      } else {
        setPartVendor([...partVendor, {
          process_id: selectedProcess,
          vendor_id: selectedVendor.vendor_id,
          vendor_name: selectedVendor.vendor_name,
          cost: selectedVendor.delivery_cost,
          delivery_time: selectedVendor.delivery_time
        }])
      }
      setShowVendorDialog(false)
    } else {
      setErrors(newErrors)
    }
  }

  const fileInputRef = useRef<HTMLInputElement>(null);
  const handleCardClick = () => {
    if(fileInputRef.current){
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (event:any) => {
    const file = event.target.files[0];
    if (file) {
      setPartImage(file)
      setPartImageName(file.name)
    }
  };

  return (
    <V2PageShell currentPage="parts">
      <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 2, pb: 2, mb: 3, borderBottom: `2px solid ${v2Colors.ink}` }}>
        <Box>
          <Typography sx={{ fontSize: '11px', letterSpacing: '.09em', textTransform: 'uppercase', color: v2Colors.faint, fontWeight: 600, mb: 0.5 }}>Part → Parts</Typography>
          <Typography variant="h4" sx={{ fontSize: '25px' }}>New Part</Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button variant="outlined" onClick={() => navigate(-1)}>Cancel</Button>
          <Button variant="contained" color="secondary" onClick={(e: any) => handleSubmit(e)}>Save Part</Button>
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
                      {partImage ? <img src={URL.createObjectURL(partImage)} style={{ height: '96px', width: '96px', objectFit: 'cover' }}
                       /> : <FcAddImage style={{ height: '42px', width: '42px' }}/>}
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
                      label="Name"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      error={!!errors?.name}
                      helperText={errors?.name}
                    />
                  </Grid2>
                  <Grid2 size={{ xs: 12, sm: 6, md: 4 }}>
                    <TextField
                      size='small'
                      variant="outlined"
                      fullWidth
                      label="Part Code"
                      name="part_code"
                      value={formData.part_code}
                      onChange={handleChange}
                    />
                  </Grid2>
                  <Grid2 size={{ xs: 12, sm: 6, md: 4 }}>
                    <FormControl fullWidth>
                      <InputLabel id="demo-multiple-checkbox-label">Type</InputLabel>
                      <Select
                        labelId="demo-multiple-checkbox-label"
                        id="demo-multiple-checkbox"
                        size='small'
                        multiple
                        required
                        value={selectedType}
                        onChange={handleMultiProcessChange}
                        input={<OutlinedInput label="Tag" />}
                        renderValue={(selected) => (
                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                            {selected.map((value: any) => (
                              value.length > 0 ?
                                <Chip key={value} label={value} /> : <></>
                            ))}
                          </Box>
                        )}
                      >
                        {['Machine', 'Spares', 'SPM'].map((type) => (
                          <MenuItem key={type} value={type}>
                            <Checkbox checked={selectedType.includes(type)} />
                            <ListItemText primary={type} />
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid2>
                  <Grid2 size={{ xs: 12, sm: 6, md: 6 }}>
                    <TextField
                      size='small'
                      variant="outlined"
                      fullWidth
                      label="Minimum Stock Qty."
                      name="minimum_stock_qty"
                      required
                      value={formData.minimum_stock_qty}
                      onChange={handleChange}
                      error={!!errors?.minimum_stock_qty}
                      helperText={errors?.minimum_stock_qty}
                    />
                  </Grid2>
                  <Grid2 size={{ xs: 12, sm: 6, md: 6 }}>
                    <TextField
                      size='small'
                      variant="outlined"
                      fullWidth
                      label="Available Qty."
                      name="available_qty"
                      required
                      value={formData.available_qty}
                      onChange={handleChange}
                      error={!!errors?.available_qty}
                      helperText={errors?.available_qty}
                    />
                  </Grid2>
                </Grid2>
              </Grid2>
            </Grid2>
          </V2Panel>
        </Grid2>

        <Grid2 size={12}>
          <V2Panel title="Process & Vendor Mapping" caption="Every process needs at least one vendor" sx={{ mb: 0 }}>
            <Grid2 container spacing={2} alignItems="flex-start">
              <Grid2 size={{ xs: 12, md: 5 }}>
                <Box sx={{ border: `1px solid ${v2Colors.line}`, borderRadius: '8px', overflow: 'hidden' }}>
                  <Box sx={{
                    padding: '12px 16px', fontWeight: 700, fontSize: '13px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    backgroundColor: v2Colors.secondaryTint, color: v2Colors.secondary,
                  }}>
                    <span>Process</span>
                    <span style={{ fontSize: '11px', fontWeight: 600 }}>{partProcess.length} added</span>
                  </Box>
                  <Box sx={{ padding: '12px', minHeight: '220px', backgroundColor: v2Colors.surface }}>
                    {partProcess.map((process: any) => {
                      const selected = process.name == selectedProcessName
                      return <Box key={process.id} onClick={() => {
                        setSelectedProcess(process.id)
                        setSelectedProcessName(process.name)
                        setSelectedProcessPartId(process.part_process_id)
                      }} sx={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1,
                        padding: '10px 12px', border: `1px solid ${selected ? v2Colors.secondary : v2Colors.line}`, borderRadius: '4px', mb: 1, cursor: 'pointer',
                        fontSize: '13.5px', fontWeight: 600, backgroundColor: selected ? v2Colors.secondary : v2Colors.surface,
                        color: selected ? '#fff' : v2Colors.ink, '&:hover': { borderColor: v2Colors.secondary },
                      }}>
                        <span>{process.name}</span>
                        <Box component="button" type="button" onClick={(e: any) => {
                          e.stopPropagation()
                          setPartProcess(partProcess.filter((p) => p.id !== process.id))
                          setPartVendor(partVendor.filter((v) => v.process_id !== process.id))
                          if (selectedProcess === process.id) {
                            setSelectedProcess("")
                            setSelectedProcessName("")
                            setSelectedProcessPartId("")
                          }
                        }} sx={{
                          border: 0, background: 'none', cursor: 'pointer', p: 0, flex: 'none',
                          display: 'inline-flex', alignItems: 'center', color: selected ? '#fff' : v2Colors.muted,
                          '&:hover': { color: selected ? '#fff' : v2Colors.primary },
                        }}>
                          <IoMdCloseCircle size={16} />
                        </Box>
                      </Box>
                    })}
                  </Box>
                  <Box sx={{ padding: '0 12px 12px' }}>
                    <Button variant="outlined" size="small" fullWidth startIcon={<Add />}
                      onClick={() => {
                        setTempSelectedProcessIds([])
                        setShowProcessDialog(true)
                      }}>
                      Add Process
                    </Button>
                  </Box>
                </Box>
              </Grid2>

              <Grid2 size={{ xs: 12, md: 7 }}>
                <Box sx={{ border: `1px solid ${v2Colors.line}`, borderRadius: '8px', overflow: 'hidden' }}>
                  <Box sx={{
                    padding: '12px 16px', fontWeight: 700, fontSize: '13px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    backgroundColor: v2Colors.primaryTint, color: v2Colors.primary,
                  }}>
                    <span>{selectedProcessName ? `Vendors — ${selectedProcessName}` : 'Vendors'}</span>
                  </Box>
                  <Box sx={{ padding: '12px', minHeight: '220px', backgroundColor: v2Colors.surface }}>
                    {selectedProcess.length == 0 ? (
                      <Box sx={{ textAlign: 'center', color: v2Colors.muted, fontSize: '13px', padding: '40px 10px' }}>
                        Select a process on the left to view or add vendors
                      </Box>
                    ) : partVendor.filter((pv: any) => pv.process_id == selectedProcess)?.map((vendor: any) => (
                      <Box key={vendor.vendor_id} sx={{ border: `1px solid ${v2Colors.line}`, borderRadius: '4px', mb: 1.25, overflow: 'hidden' }}>
                        <Box sx={{ padding: '9px 12px', fontSize: '13px', fontWeight: 700, borderBottom: `1px dashed ${v2Colors.line}` }}>
                          {vendor.vendor_name}
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', padding: '9px 12px', fontSize: '13px', borderBottom: `1px dashed ${v2Colors.line}` }}>
                          <span style={{ color: v2Colors.muted }}>Cost</span>
                          <span style={{ fontWeight: 600, fontFamily: v2Fonts.mono }}>₹{vendor.cost}</span>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', padding: '9px 12px', fontSize: '13px' }}>
                          <span style={{ color: v2Colors.muted }}>Delivery</span>
                          <span style={{ fontWeight: 600, fontFamily: v2Fonts.mono }}>{vendor.delivery_time} Days</span>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, padding: '7px 10px', backgroundColor: v2Colors.surface2 }}>
                          <Box component="button" type="button" sx={iconActionSx} onClick={() => {
                            setEditVendor(true)
                            setShowVendorDialog(true)
                            setSelectedVendor({
                              vendor_id: vendor.vendor_id,
                              vendor_name: vendor.vendor_name,
                              delivery_cost: vendor.cost,
                              delivery_time: vendor.delivery_time
                            })
                            setErrors({})
                          }}>
                            <MdOutlineEdit />
                          </Box>
                          <Box component="button" type="button" sx={iconActionSx} onClick={() => {
                            setPartVendor(partVendor.filter((p) => p.process_id !== selectedProcess || p.vendor_id !== vendor.vendor_id))
                          }}>
                            <MdDeleteOutline />
                          </Box>
                        </Box>
                      </Box>
                    ))}
                  </Box>
                  {selectedProcess.length > 0 && <Box sx={{ padding: '0 12px 12px' }}>
                    <Button variant="outlined" size="small" fullWidth color='primary' startIcon={<Add />}
                      onClick={() => {
                        setEditVendor(false)
                        setShowVendorDialog(true)
                        dispatch(fetchVendors({ searchText: selectedProcessName }))
                        setSelectedVendor({
                          vendor_id: "",
                          vendor_name: "",
                          delivery_cost: "",
                          delivery_time: 0
                        })
                        setErrors({})
                      }}>
                      Add New Vendor
                    </Button>
                  </Box>}
                </Box>
              </Grid2>
            </Grid2>
            <Typography sx={{ fontSize: '11.5px', color: v2Colors.faint, mt: 1.5 }}>
              Select a process on the left to view or add the vendors mapped to it. A part can have several processes, and each process can have several vendors with its own cost and delivery time.
            </Typography>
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
            <Button variant="outlined" size="small" startIcon={<Add />}
              onClick={() => {
                setTempSelectedMachineNames([])
                setMachineDialog(true)
              }}>
              Add Machine
            </Button>
          </V2Panel>
        </Grid2>

        <Grid2 size={{ xs: 12, md: 6 }}>
          <V2Panel title="Attachments" sx={{ mb: 0, height: '100%' }}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: partFileNames.length ? 1.5 : 0 }}>
              {partFileNames.map((map: any) => (
                <Box key={map} sx={{
                  display: 'flex', alignItems: 'center', gap: 0.75, backgroundColor: v2Colors.surface2,
                  border: `1px solid ${v2Colors.line}`, borderRadius: '20px', padding: '4px 6px 4px 12px',
                  fontSize: '13px', fontWeight: 600,
                }}>
                  {map}
                  <Box component="button" type="button" onClick={() => {
                    setPartFiles(partFiles.filter((f) => f.name != map))
                    setPartFileNames(partFileNames.filter((f) => f != map))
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
                  const files: any = partFiles
                  const chosenFiles = Array.prototype.slice.call(event.target.files)
                  chosenFiles.map((file) => {
                    files.push(file)
                  })
                  setPartFiles(files)
                  setFileAdded(`${files.length} files added`)

                  let fileNames = partFileNames
                  chosenFiles.map((f: any) => {
                    fileNames.push(f.name)
                  })
                  setPartFileNames(fileNames)
                }}
                multiple
              />
            </Button>
          </V2Panel>
        </Grid2>
      </Grid2>

      {/* Process Drawer */}

      <V2Drawer
        open={showProcessDialog}
        onClose={() => {
          setShowProcessDialog(false)
          setTempSelectedProcessIds([])
        }}
        title="Select Process"
        actions={<>
          <Button variant='text' onClick={() => {
            setShowProcessDialog(false)
            setTempSelectedProcessIds([])
          }} sx={{ color: v2Colors.primary }}>Cancel</Button>
          <Button variant="contained" color="secondary" disabled={tempSelectedProcessIds.length == 0}
            onClick={() => {
              const newProcesses = processList.list
                .filter((value) => tempSelectedProcessIds.includes(value.id))
                .map((value) => ({ id: value.id, name: value.process_name }))
              setPartProcess([...partProcess, ...newProcesses])
              setTempSelectedProcessIds([])
              setShowProcessDialog(false)
            }}>
            {tempSelectedProcessIds.length > 0 ? `Add (${tempSelectedProcessIds.length})` : 'Add'}
          </Button>
        </>}
      >
          <List sx={{ bgcolor: 'background.paper' }}>
            {processList.list.map((value) => {
              if (partProcess.filter((f) => f.id == value.id).length == 0) {
                const labelId = `checkbox-list-label-${value.id}`;
                const checked = tempSelectedProcessIds.includes(value.id)
                return (
                  <ListItem
                    key={value.id}
                    disablePadding
                    onClick={() => {
                      setTempSelectedProcessIds(checked
                        ? tempSelectedProcessIds.filter((id) => id !== value.id)
                        : [...tempSelectedProcessIds, value.id])
                    }}>
                    <ListItemButton role={undefined} dense>
                      <Checkbox edge="start" checked={checked} tabIndex={-1} disableRipple />
                      <ListItemText id={labelId} primary={value.process_name} />
                    </ListItemButton>
                  </ListItem>
                );
              }
            })}
          </List>
      </V2Drawer>

      {/* Vendor Drawer */}

      <V2Drawer
        open={showVendorDialog}
        onClose={() => setShowVendorDialog(false)}
        title={`Add Vendor for ${selectedProcessName}`}
        actions={<>
          <Button variant='text' onClick={() => {
            setShowVendorDialog(false)
            setEditVendor(false)
          }} sx={{ color: v2Colors.primary }}>Cancel</Button>
          <Button variant="contained" startIcon={<Save />} size="small" color='secondary'
            onClick={() => {
              handleVendorSubmit()
            }}>
            Save
          </Button>
        </>}
      >
          <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 1 }}>
            <FormControl fullWidth
              error={!!errors?.vendor_name}>
              <InputLabel id="role-select-label">Vendor</InputLabel>
              <Select
                size={'small'}
                labelId="role-select-label"
                id="role-select"
                label="Vendor"

                value={selectedVendor.vendor_id}
                onChange={(e) => {
                  setSelectedVendor({ ...selectedVendor, vendor_id: e.target.value, vendor_name: vendors.list?.find((v) => v.id == e.target.value)?.vendor_name })
                }}
              >

                {!editVendor && vendors && vendors.list?.length > 0 && vendors.list?.map((vendor) => {
                  const existing_vendor = partVendor.filter((v: any) => v.vendor_id == vendor.id && v.process_id == selectedProcess)
                  if (existing_vendor.length == 0) {
                    return <MenuItem value={vendor.id}>{vendor.vendor_name}</MenuItem>
                  }
                })}
                {editVendor && <MenuItem value={selectedVendor.vendor_id}>{selectedVendor.vendor_name}</MenuItem>}
              </Select>
            </FormControl>
            <AddNewIconButton title="Add new vendor" onClick={() => navigate('/v2/vendors/newVendor')} />
          </Box>

          <TextField
            size={'small'}
            fullWidth
            required
            id="email"
            label="Cost"
            name="email"
            sx={{ mt: 2 }}
            error={!!errors?.delivery_cost}
            helperText={errors?.delivery_cost}
            value={selectedVendor.delivery_cost}
            onChange={(e) => {
              setSelectedVendor({ ...selectedVendor, delivery_cost: e.target.value })
            }} />

          <TextField
            size={'small'}
            fullWidth
            required
            sx={{ mt: 2 }}
            id="email"
            label="Delivery Time"
            name="email"
            type={'number'}
            error={!!errors?.delivery_time}
            helperText={errors?.delivery_time}
            value={selectedVendor.delivery_time}
            onChange={(e: any) => {
              setSelectedVendor({ ...selectedVendor, delivery_time: e.target.value })
            }} />
      </V2Drawer>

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
