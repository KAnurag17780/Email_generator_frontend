import axios from "axios";
import React, { useState } from "react";
import { Container, Typography , Box, FormControl 
    , Button, InputLabel , TextField ,Select , MenuItem, 
    CircularProgress} from "@mui/material";

function App() {

  const [emailContent ,setemailContent] = useState('');
  const [ tone , settone] = useState('');
  const [ genratedReply, setgenratedReply ] = useState('');
  const [ loading, setloading ] = useState(false);

  const handleSubmit = async () => {
    
    setloading(true);
    try {
        const response  = await axios.post("http://localhost:8080/api/email/generate" ,
        {
           emailContent ,
           tone });

       setgenratedReply(typeof response.data === 'string' ? 
        response.data : JSON.stringify(response.data)
       );      

    } catch (error) {
      
    } finally {
      setloading(false);
    }

  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Email Reply Generator
      </Typography>

      <Box sx={{mx: 3}}>
        <TextField 
        fullWidth
        multiline
        rows={5}
        variant='outlined'
        label="Orignal Emmail Content "
        value={emailContent || ''}
        onChange={(e) => setemailContent(e.target.value)}
        sx={{mb: 2}}
        />

        <FormControl fullWidth sx={{mb: 2}}>
        <InputLabel >Tone (Optional)</InputLabel>
        <Select
          value={tone || ''}
          label="Tone (Optional)"
          onChange={(e) => settone(e.target.value) }
        >
          <MenuItem value="">None</MenuItem>
          <MenuItem value="professional">Professional</MenuItem>
          <MenuItem value="casual">Casual</MenuItem>
          <MenuItem value="friendly">Friendly</MenuItem>
          </Select>
          </FormControl>

          <Button variant="contained" 
          sx={{mb : 2}}
          onClick={handleSubmit}
          disabled = {!emailContent || loading}>
              {loading ? <CircularProgress size={24}/> : "Generate Reply"}
          </Button>

      </Box>

      <Box
       sx={{mx: 3}} >
        <TextField 
        fullWidth
        multiline
        rows={5}
        variant='outlined'
        value={genratedReply || ''}
        readOnly
      />
      
      <Button 
      sx={{mt: 3}}
      variant='outlined'
      onClick={() => navigator.clipboard.writeText(genratedReply)}
      >
        Copy To Clipboard
      </Button>

      </Box>


    </Container>
  );
}

export default App;
