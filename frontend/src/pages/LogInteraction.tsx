import React, { useEffect, useState, useRef } from 'react';
import { 
  Box, Tabs, Tab, Card, CardContent, Typography, Grid, TextField, Button, 
  MenuItem, Select, InputLabel, FormControl, Chip, OutlinedInput, 
  Avatar, CircularProgress, Divider, Paper, Drawer, Alert, Badge, List, ListItem, ListItemText, Tooltip, IconButton
} from '@mui/material';
import EditNoteOutlined from '@mui/icons-material/EditNoteOutlined';
import AutoAwesome from '@mui/icons-material/AutoAwesome';
import Send from '@mui/icons-material/Send';
import Mic from '@mui/icons-material/Mic';
import CheckCircleOutline from '@mui/icons-material/CheckCircleOutline';
import Error from '@mui/icons-material/Error';
import WarningAmber from '@mui/icons-material/WarningAmber';
import BookmarkBorder from '@mui/icons-material/BookmarkBorder';
import CalendarMonth from '@mui/icons-material/CalendarMonth';
import InfoOutlined from '@mui/icons-material/InfoOutlined';
import FilePresent from '@mui/icons-material/FilePresent';
import CloudUpload from '@mui/icons-material/CloudUpload';
import AssignmentTurnedIn from '@mui/icons-material/AssignmentTurnedIn';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { setHCPs } from '../store/hcpSlice';
import { addMessage, clearChat, setSessionId } from '../store/chatSlice';
import { setAIResults, updateExtractedEntityField, clearAIResults } from '../store/aiSlice';
import { showNotification } from '../store/notificationSlice';
import API from '../utils/api';

const PRODUCT_OPTIONS = ["CardioPlus", "NeuroMax", "GlycaCare", "OncoFree", "RespiClear", "LipoShield"];
const VISIT_TYPES = ["In-Person", "Virtual", "Phone", "Email"];

const LogInteraction: React.FC = () => {
  const dispatch = useDispatch();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Slices
  const { name: userName } = useSelector((state: RootState) => state.auth);
  const { hcps } = useSelector((state: RootState) => state.hcp);
  const { messages, sessionId, loading: chatLoading } = useSelector((state: RootState) => state.chat);
  const aiState = useSelector((state: RootState) => state.ai);

  // Tabs
  const [activeTab, setActiveTab] = useState(0);

  // Form State (Tab 1)
  const [selectedHcpId, setSelectedHcpId] = useState<string>('');
  const [visitDate, setVisitDate] = useState<string>(new Date().toISOString().substring(0, 10));
  const [visitTime, setVisitTime] = useState<string>('10:00');
  const [visitType, setVisitType] = useState<string>('In-Person');
  const [productsDiscussed, setProductsDiscussed] = useState<string[]>([]);
  const [notes, setNotes] = useState<string>('');
  const [samplesDistributed, setSamplesDistributed] = useState<string>('');
  const [followUpDate, setFollowUpDate] = useState<string>('');
  const [attachments, setAttachments] = useState<File[]>([]);
  const [submittingForm, setSubmittingForm] = useState(false);

  // Chat State (Tab 2)
  const [chatInput, setChatInput] = useState('');
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Load HCPs on mount
  useEffect(() => {
    API.get('/api/hcps')
      .then((res) => {
        dispatch(setHCPs(res.data));
      })
      .catch(() => {});
      
    // Create random chat session id
    if (!sessionId) {
      const randId = 'session_' + Math.random().toString(36).substring(2, 11);
      dispatch(setSessionId(randId));
    }
  }, []);

  // Auto-scroll chat
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, chatLoading]);

  // Tab change
  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  // Auto fill specialty/hospital/territory for Selected HCP in Tab 1
  const selectedHcp = hcps.find(h => String(h.id) === selectedHcpId);

  // Handle file uploads (Mocked)
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setAttachments([...attachments, ...filesArray]);
      dispatch(showNotification({ message: `${filesArray.length} file(s) attached.`, severity: 'success' }));
    }
  };

  // Reset form
  const resetForm = () => {
    setSelectedHcpId('');
    setVisitDate(new Date().toISOString().substring(0, 10));
    setVisitType('In-Person');
    setProductsDiscussed([]);
    setNotes('');
    setSamplesDistributed('');
    setFollowUpDate('');
    setAttachments([]);
  };

  // Submit Structured Form (Tab 1)
  const handleFormSubmit = async (e: React.FormEvent, isDraft = false) => {
    e.preventDefault();
    if (!selectedHcpId) {
      dispatch(showNotification({ message: 'Please select a Healthcare Professional', severity: 'warning' }));
      return;
    }

    setSubmittingForm(true);
    try {
      const payload = {
        hcp_id: Number(selectedHcpId),
        visit_date: visitDate,
        visit_type: visitType,
        notes: notes || '',
        ai_summary: isDraft ? 'Draft record saved.' : `Representative logged visit details for ${selectedHcp?.name}. Discussed ${productsDiscussed.join(', ')}.`,
        sentiment: 'Neutral',
        follow_up_date: followUpDate || null
      };

      await API.post('/api/interactions', payload);
      dispatch(showNotification({ 
        message: isDraft ? 'Draft interaction saved successfully!' : 'Interaction logged successfully!', 
        severity: 'success' 
      }));
      resetForm();
    } catch (err: any) {
      const errMsg = err.response?.data?.detail || 'Failed to submit interaction';
      dispatch(showNotification({ message: errMsg, severity: 'error' }));
    } finally {
      setSubmittingForm(false);
    }
  };

  // Send message in Chat (Tab 2)
  const handleSendChatMessage = async () => {
    if (!chatInput.trim() || chatLoading) return;

    const userText = chatInput.trim();
    setChatInput('');

    // Add user message to Redux
    dispatch(addMessage({ role: 'user', message: userText }));

    // Trigger loader
    dispatch(addMessage({ role: 'assistant', message: 'Analyzing transcript...', id: -99 })); // loader placeholder is handled by setting loading = true
    
    try {
      const response = await API.post('/api/chat', {
        session_id: sessionId,
        message: userText
      });

      // Remove placeholder loading message and add real message
      const cleanedMsgs = messages.filter(m => m.id !== -99);
      
      // Update chat slice
      dispatch(addMessage({ role: 'assistant', message: response.data.reply }));

      // Load AI extracted review data to Redux
      dispatch(setAIResults({
        extracted_entities: response.data.extracted_entities,
        sentiment: response.data.sentiment,
        compliance_alerts: response.data.compliance_alerts,
        recommendations: response.data.recommendations,
        validation_errors: response.data.validation_errors
      }));
    } catch (err: any) {
      dispatch(showNotification({ message: 'Error communicating with AI assistant', severity: 'error' }));
    }
  };

  // Quick preset transcription inject
  const handleInjectTranscript = () => {
    setChatInput("I met Dr. Sharma today at Apollo Hospital. We discussed CardioPlus. He appreciated its safety profile but requested additional clinical evidence. I provided two sample packs and scheduled a follow-up visit next month.");
  };

  // Voice recording simulation
  const handleVoiceSimulation = () => {
    dispatch(showNotification({ message: "Speech-to-text recording started (simulated)... Speak now.", severity: 'info' }));
    setTimeout(() => {
      setChatInput("I met Dr. Patel at General Hospital. We reviewed NeuroMax side effects. He requested scientific reviews and scheduled a follow-up next week.");
      dispatch(showNotification({ message: "Transcription complete!", severity: 'success' }));
    }, 2000);
  };

  // Submit AI Review Panel
  const handleAIReviewSubmit = async () => {
    // Look up HCP ID matching extracted doctor_name or fallback to Dr. Sharma
    let hcpIdToUse = 1; // default to Dr. Sharma
    const matchedHcp = hcps.find(h => h.name.toLowerCase().includes(aiState.extractedEntities.doctor_name.toLowerCase()));
    if (matchedHcp) {
      hcpIdToUse = matchedHcp.id;
    }

    try {
      const payload = {
        hcp_id: hcpIdToUse,
        visit_date: new Date().toISOString().substring(0, 10),
        visit_type: 'In-Person',
        notes: `AI Transcribed Note: Received feedback: ${aiState.extractedEntities.feedback}. Objections: ${aiState.extractedEntities.objections.join(', ')}.`,
        ai_summary: `AI Generated Summary: Visited ${aiState.extractedEntities.doctor_name} at ${aiState.extractedEntities.hospital}. Products discussed: ${aiState.extractedEntities.products_discussed.join(', ')}. Extracted sentiment: ${aiState.sentiment}.`,
        sentiment: aiState.sentiment,
        follow_up_date: aiState.extractedEntities.follow_up_date || null
      };

      await API.post('/api/interactions', payload);
      dispatch(showNotification({ message: 'Interaction verified and saved to CRM database!', severity: 'success' }));
      dispatch(clearAIResults());
      dispatch(clearChat());
      // Re-generate session
      const randId = 'session_' + Math.random().toString(36).substring(2, 11);
      dispatch(setSessionId(randId));
    } catch (err: any) {
      dispatch(showNotification({ message: 'Failed to save reviewed interaction', severity: 'error' }));
    }
  };

  return (
    <Grid container spacing={4} sx={{ height: 'calc(100vh - 120px)' }}>
      {/* Left Area: Tab Form or Chat */}
      <Grid item xs={12} md={aiState.reviewPanelOpen ? 7 : 12} sx={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Card sx={{ flexShrink: 0 }}>
          <Tabs value={activeTab} onChange={handleTabChange} textColor="primary" indicatorColor="primary" variant="fullWidth">
            <Tab icon={<EditNoteOutlined />} label="Structured Form" sx={{ fontWeight: 700 }} />
            <Tab icon={<AutoAwesome />} label="AI Conversation Log" sx={{ fontWeight: 700 }} />
          </Tabs>
        </Card>

        {/* Tab 1: Structured Form */}
        {activeTab === 0 && (
          <Box sx={{ flexGrow: 1, overflowY: 'auto' }}>
            <Card>
              <CardContent sx={{ p: 4 }}>
                <form onSubmit={(e) => handleFormSubmit(e)}>
                  <Grid container spacing={3}>
                    <Grid item xs={12} sm={6}>
                      <FormControl fullWidth required>
                        <InputLabel>HCP Doctor</InputLabel>
                        <Select
                          value={selectedHcpId}
                          onChange={(e) => setSelectedHcpId(e.target.value)}
                          label="HCP Doctor"
                        >
                          {hcps.map((hcp) => (
                            <MenuItem key={hcp.id} value={String(hcp.id)}>{hcp.name}</MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        label="Specialty"
                        fullWidth
                        disabled
                        value={selectedHcp?.specialty || 'Select Doctor to Autofill'}
                        InputLabelProps={{ shrink: !!selectedHcp }}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        label="Hospital"
                        fullWidth
                        disabled
                        value={selectedHcp?.hospital || 'Select Doctor to Autofill'}
                        InputLabelProps={{ shrink: !!selectedHcp }}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        label="Territory"
                        fullWidth
                        disabled
                        value={selectedHcp?.territory || 'Select Doctor to Autofill'}
                        InputLabelProps={{ shrink: !!selectedHcp }}
                      />
                    </Grid>

                    <Grid item xs={12} sm={4}>
                      <TextField
                        type="date"
                        label="Visit Date"
                        fullWidth
                        required
                        value={visitDate}
                        onChange={(e) => setVisitDate(e.target.value)}
                      />
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <TextField
                        type="time"
                        label="Visit Time"
                        fullWidth
                        value={visitTime}
                        onChange={(e) => setVisitTime(e.target.value)}
                      />
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <FormControl fullWidth required>
                        <InputLabel>Visit Type</InputLabel>
                        <Select
                          value={visitType}
                          onChange={(e) => setVisitType(e.target.value)}
                          label="Visit Type"
                        >
                          {VISIT_TYPES.map((t) => (
                            <MenuItem key={t} value={t}>{t}</MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>

                    <Grid item xs={12}>
                      <FormControl fullWidth>
                        <InputLabel>Products Discussed</InputLabel>
                        <Select
                          multiple
                          value={productsDiscussed}
                          onChange={(e) => setProductsDiscussed(typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value)}
                          input={<OutlinedInput label="Products Discussed" />}
                          renderValue={(selected) => (
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                              {selected.map((value) => (
                                <Chip key={value} label={value} size="small" color="primary" />
                              ))}
                            </Box>
                          )}
                        >
                          {PRODUCT_OPTIONS.map((name) => (
                            <MenuItem key={name} value={name}>{name}</MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>

                    <Grid item xs={12}>
                      <TextField
                        label="Discussion Notes"
                        placeholder="Detail the discussion topics, questions asked, interest levels, objections raised, etc..."
                        multiline
                        rows={4}
                        fullWidth
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                      />
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <TextField
                        label="Samples Distributed"
                        placeholder="e.g. 2 packs CardioPlus"
                        fullWidth
                        value={samplesDistributed}
                        onChange={(e) => setSamplesDistributed(e.target.value)}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        type="date"
                        label="Follow-up Date"
                        fullWidth
                        value={followUpDate}
                        onChange={(e) => setFollowUpDate(e.target.value)}
                        InputLabelProps={{ shrink: true }}
                      />
                    </Grid>

                    {/* File Attachment Mock */}
                    <Grid item xs={12}>
                      <Box sx={{ border: '1px dashed', borderColor: 'divider', p: 3, borderRadius: 3, textAlign: 'center' }}>
                        <input
                          type="file"
                          multiple
                          ref={fileInputRef}
                          style={{ display: 'none' }}
                          onChange={handleFileChange}
                        />
                        <CloudUpload color="primary" sx={{ fontSize: 40, mb: 1 }} />
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          Upload clinical attachments or receipts
                        </Typography>
                        <Button 
                          size="small" 
                          variant="outlined" 
                          sx={{ mt: 1.5 }}
                          onClick={() => fileInputRef.current?.click()}
                        >
                          Browse Files
                        </Button>
                        {attachments.length > 0 && (
                          <Box sx={{ mt: 2, display: 'flex', flexWrap: 'wrap', gap: 1, justifyContent: 'center' }}>
                            {attachments.map((file, idx) => (
                              <Chip 
                                key={idx} 
                                label={file.name} 
                                size="small"
                                icon={<FilePresent />}
                                onDelete={() => setAttachments(attachments.filter((_, i) => i !== idx))}
                              />
                            ))}
                          </Box>
                        )}
                      </Box>
                    </Grid>
                  </Grid>

                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 4 }}>
                    <Button variant="outlined" color="inherit" onClick={resetForm}>
                      Reset Form
                    </Button>
                    <Button variant="outlined" color="primary" onClick={(e) => handleFormSubmit(e, true)}>
                      Save Draft
                    </Button>
                    <Button 
                      type="submit" 
                      variant="contained" 
                      color="primary"
                      disabled={submittingForm}
                    >
                      {submittingForm ? 'Submitting...' : 'Submit Interaction'}
                    </Button>
                  </Box>
                </form>
              </CardContent>
            </Card>
          </Box>
        )}

        {/* Tab 2: AI Conversation */}
        {activeTab === 1 && (
          <Card sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
            {/* Suggestions Banner */}
            <Box sx={{ p: 2, bgcolor: (theme) => theme.palette.mode === 'light' ? '#f0fdfa' : '#115e5933', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <InfoOutlined color="primary" fontSize="small" />
                <Typography variant="caption" sx={{ fontWeight: 600 }}>
                  Enter raw visit details or transcript and let the AI extract CRM fields.
                </Typography>
              </Box>
              <Button size="small" variant="text" onClick={handleInjectTranscript} sx={{ fontWeight: 700 }}>
                Prefill Sharma Transcript
              </Button>
            </Box>

            {/* Chat Messages viewport */}
            <Box sx={{ flexGrow: 1, p: 3, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 2 }}>
              {messages.length === 0 ? (
                <Box sx={{ my: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5, opacity: 0.5 }}>
                  <AutoAwesome sx={{ fontSize: 48 }} />
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    AI Conversation Log. Type or dictate visit transcripts.
                  </Typography>
                </Box>
              ) : (
                messages.map((msg, index) => {
                  const isUser = msg.role === 'user';
                  return (
                    <Box 
                      key={index} 
                      sx={{ 
                        display: 'flex', 
                        flexDirection: isUser ? 'row-reverse' : 'row', 
                        alignItems: 'flex-start',
                        gap: 1.5 
                      }}
                    >
                      <Avatar sx={{ bgcolor: isUser ? 'secondary.main' : 'primary.main', width: 32, height: 32, fontSize: '0.8rem', fontWeight: 700 }}>
                        {isUser ? userName?.slice(0, 2).toUpperCase() || 'MR' : 'AI'}
                      </Avatar>
                      <Paper 
                        elevation={0}
                        sx={{ 
                          p: 2, 
                          maxWidth: '75%', 
                          borderRadius: isUser ? '16px 2px 16px 16px' : '2px 16px 16px 16px',
                          bgcolor: isUser 
                            ? 'secondary.main' 
                            : (theme) => theme.palette.mode === 'light' ? '#f1f5f9' : '#334155',
                          color: isUser ? 'white' : 'text.primary',
                        }}
                      >
                        <Typography variant="body2" sx={{ whiteSpace: 'pre-line' }}>
                          {msg.message}
                        </Typography>
                      </Paper>
                    </Box>
                  );
                })
              )}
              
              {/* Loader indicator */}
              {chatLoading && (
                <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                  <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32, fontSize: '0.8rem' }}>AI</Avatar>
                  <Paper elevation={0} sx={{ p: 2, bgcolor: (theme) => theme.palette.mode === 'light' ? '#f1f5f9' : '#334155' }}>
                    <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center', height: 20 }}>
                      <CircularProgress size={16} />
                      <Typography variant="caption" sx={{ ml: 1, fontWeight: 500 }}>LangGraph compliance check & extraction in progress...</Typography>
                    </Box>
                  </Paper>
                </Box>
              )}
              
              <div ref={chatBottomRef} />
            </Box>

            {/* Input Bar */}
            <Box sx={{ p: 2, borderTop: '1px solid', borderColor: 'divider', display: 'flex', gap: 1.5, alignItems: 'center', flexShrink: 0 }}>
              <Tooltip title="Voice Input (Simulated)">
                <IconButton onClick={handleVoiceSimulation} color="primary">
                  <Mic />
                </IconButton>
              </Tooltip>
              <TextField
                placeholder="Describe your meeting with the HCP..."
                fullWidth
                size="small"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendChatMessage()}
              />
              <IconButton 
                onClick={handleSendChatMessage} 
                color="primary"
                disabled={!chatInput.trim() || chatLoading}
              >
                <Send />
              </IconButton>
            </Box>
          </Card>
        )}
      </Grid>

      {/* Right Area: AI Review Drawer / Recommendations */}
      {aiState.reviewPanelOpen && (
        <Grid item xs={12} md={5} sx={{ height: '100%', overflowY: 'auto' }}>
          <Card sx={{ border: '2px solid', borderColor: 'primary.main', height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ p: 2.5, bgcolor: 'primary.main', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <AutoAwesome />
                <Typography variant="h6" sx={{ fontWeight: 800 }}>
                  AI Verification Panel
                </Typography>
              </Box>
              <Chip 
                label={`Sentiment: ${aiState.sentiment}`} 
                color={aiState.sentiment === 'Positive' ? 'success' : aiState.sentiment === 'Negative' ? 'error' : 'default'}
                size="small"
                sx={{ fontWeight: 700, borderRadius: '8px' }}
              />
            </Box>

            <Box sx={{ p: 3, flexGrow: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 3 }}>
              {/* Warnings and alerts */}
              {aiState.validationErrors.length > 0 && (
                <Alert severity="warning" icon={<Error />} sx={{ borderRadius: 3 }}>
                  <Typography variant="caption" sx={{ fontWeight: 700 }}>Missing Information:</Typography>
                  <ul style={{ margin: 0, paddingLeft: 16 }}>
                    {aiState.validationErrors.map((err, i) => (
                      <li key={i}><Typography variant="caption">{err}</Typography></li>
                    ))}
                  </ul>
                </Alert>
              )}

              {aiState.complianceAlerts.length > 0 && (
                <Alert severity="error" icon={<WarningAmber />} sx={{ borderRadius: 3 }}>
                  <Typography variant="caption" sx={{ fontWeight: 700, display: 'block' }}>Compliance Risks Detected:</Typography>
                  {aiState.complianceAlerts.map((alert, i) => (
                    <Typography key={i} variant="caption" sx={{ display: 'block', mt: 0.5 }}>• {alert}</Typography>
                  ))}
                </Alert>
              )}

              {/* Extracted Fields Form */}
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.secondary' }}>
                  EXTRACTED CRM PARAMETERS (EDITABLE)
                </Typography>
                
                <TextField
                  label="HCP Name"
                  size="small"
                  fullWidth
                  value={aiState.extractedEntities.doctor_name}
                  onChange={(e) => dispatch(updateExtractedEntityField({ field: 'doctor_name', value: e.target.value }))}
                />

                <TextField
                  label="Specialty"
                  size="small"
                  fullWidth
                  value={aiState.extractedEntities.specialty}
                  onChange={(e) => dispatch(updateExtractedEntityField({ field: 'specialty', value: e.target.value }))}
                />

                <TextField
                  label="Hospital"
                  size="small"
                  fullWidth
                  value={aiState.extractedEntities.hospital}
                  onChange={(e) => dispatch(updateExtractedEntityField({ field: 'hospital', value: e.target.value }))}
                />

                <FormControl fullWidth size="small">
                  <InputLabel>Products Discussed</InputLabel>
                  <Select
                    multiple
                    value={aiState.extractedEntities.products_discussed}
                    onChange={(e) => dispatch(updateExtractedEntityField({ 
                      field: 'products_discussed', 
                      value: typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value 
                    }))}
                    input={<OutlinedInput label="Products Discussed" />}
                    renderValue={(selected) => (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {selected.map((value) => (
                          <Chip key={value} label={value} size="small" />
                        ))}
                      </Box>
                    )}
                  >
                    {PRODUCT_OPTIONS.map((name) => (
                      <MenuItem key={name} value={name}>{name}</MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <TextField
                  label="Samples Distributed"
                  size="small"
                  fullWidth
                  value={aiState.extractedEntities.samples_distributed || ''}
                  onChange={(e) => dispatch(updateExtractedEntityField({ field: 'samples_distributed', value: e.target.value }))}
                />

                <TextField
                  type="date"
                  label="Suggested Follow-up Date"
                  size="small"
                  fullWidth
                  value={aiState.extractedEntities.follow_up_date || ''}
                  onChange={(e) => dispatch(updateExtractedEntityField({ field: 'follow_up_date', value: e.target.value }))}
                  InputLabelProps={{ shrink: true }}
                />

                <TextField
                  label="Doctor Feedback"
                  size="small"
                  multiline
                  rows={2}
                  fullWidth
                  value={aiState.extractedEntities.feedback || ''}
                  onChange={(e) => dispatch(updateExtractedEntityField({ field: 'feedback', value: e.target.value }))}
                />
              </Box>

              <Divider />

              {/* Scientific Recommendations Panel */}
              {aiState.recommendations && (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <BookmarkBorder color="primary" />
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                      Next Best Actions & Material Recommends
                    </Typography>
                  </Box>

                  {aiState.recommendations.recommended_scientific_material.length > 0 && (
                    <Box>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, display: 'block', mb: 0.5 }}>
                        SUGGESTED SCIENTIFIC LITERATURE
                      </Typography>
                      {aiState.recommendations.recommended_scientific_material.map((mat: string, i: number) => (
                        <Chip key={i} label={mat} variant="outlined" size="small" sx={{ mr: 0.5, mb: 0.5, borderRadius: '8px', fontSize: '0.75rem' }} />
                      ))}
                    </Box>
                  )}

                  {aiState.recommendations.webinar_invitation_suggestion && (
                    <Box>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, display: 'block', mb: 0.5 }}>
                        RECOMMENDED WEBINAR
                      </Typography>
                      <Paper variant="outlined" sx={{ p: 1, borderRadius: 2, bgcolor: 'background.default' }}>
                        <Typography variant="caption" sx={{ fontWeight: 600 }}>
                          {aiState.recommendations.webinar_invitation_suggestion}
                        </Typography>
                      </Paper>
                    </Box>
                  )}

                  {aiState.recommendations.sample_replenishment_reminder && (
                    <Box>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, display: 'block', mb: 0.5 }}>
                        SAMPLE ALERTS
                      </Typography>
                      <Paper variant="outlined" sx={{ p: 1, borderRadius: 2, bgcolor: 'background.default', borderLeft: '3px solid #f59e0b' }}>
                        <Typography variant="caption" sx={{ fontWeight: 600 }}>
                          {aiState.recommendations.sample_replenishment_reminder}
                        </Typography>
                      </Paper>
                    </Box>
                  )}
                </Box>
              )}
            </Box>

            {/* Actions */}
            <Box sx={{ p: 2.5, borderTop: '1px solid', borderColor: 'divider', display: 'flex', gap: 2, flexShrink: 0 }}>
              <Button 
                variant="outlined" 
                color="inherit" 
                fullWidth 
                onClick={() => dispatch(clearAIResults())}
                sx={{ borderRadius: 2.5 }}
              >
                Discard
              </Button>
              <Button 
                variant="contained" 
                color="primary" 
                fullWidth 
                onClick={handleAIReviewSubmit}
                startIcon={<AssignmentTurnedIn />}
                sx={{ borderRadius: 2.5 }}
              >
                Approve & Save
              </Button>
            </Box>
          </Card>
        </Grid>
      )}
    </Grid>
  );
};

export default LogInteraction;
