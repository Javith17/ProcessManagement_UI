import * as React from 'react';
import { Box, TextField, Typography, createFilterOptions } from '@mui/material';
import Autocomplete from '@mui/material/Autocomplete';

const getOrderNo = (option: any) => option?.quotation?.quotation_no || option?.spares_quotation?.quotation_no || ''
const getCustomerName = (option: any) => option?.customer?.customer_name || ''

const filterOptions = createFilterOptions({
  stringify: (option: any) => `${getOrderNo(option)} ${getCustomerName(option)}`
})

export default function OrderPicker({ options, value, onChange, label, error, helperText }: {
  options: any[],
  value: any,
  onChange: (order: any) => void,
  label?: string,
  error?: boolean,
  helperText?: string
}) {
  return (
    <Autocomplete
      fullWidth
      size='small'
      options={options || []}
      value={value}
      filterOptions={filterOptions}
      getOptionLabel={(option: any) => {
        const orderNo = getOrderNo(option)
        const customerName = getCustomerName(option)
        return customerName ? `${orderNo} - ${customerName}` : orderNo
      }}
      isOptionEqualToValue={(option: any, val: any) => option.id === val.id}
      onChange={(e, val) => onChange(val)}
      renderOption={(props, option: any) => (
        <Box component="li" {...props} key={option.id}>
          <Box>
            <Typography variant="body2">{getOrderNo(option)}</Typography>
            <Typography variant="caption" color="text.secondary">{getCustomerName(option)}</Typography>
          </Box>
        </Box>
      )}
      renderInput={(params) => (
        <TextField
          {...params}
          label={label || 'Search order by order no. or customer name'}
          error={error}
          helperText={helperText}
        />
      )}
    />
  );
}
