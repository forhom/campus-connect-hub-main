import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { FileText, Download, Share2, GripVertical, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { mockEvents } from '@/data/mockData';

const DigitalTranscript = () => {
  const [events, setEvents] = useState(
    mockEvents.slice(0, 5).map((event, index) => ({
      id: event.id,
      title: event.title,
      date: event.date,
      category: event.category,
      hours: Math.floor(Math.random() * 4) + 1,
      order: index,
    }))
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const transcriptRef = useRef<HTMLDivElement>(null);

  const totalHours = events.reduce((sum, event) => sum + event.hours, 0);

  const handleDragEnd = (result: any) => {
    if (!result.destination) return;

    const items = Array.from(events);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    setEvents(items.map((item, index) => ({ ...item, order: index })));
    toast.success('Order updated');
  };

  const generatePDF = async () => {
    if (!transcriptRef.current) return;

    setIsGenerating(true);
    toast.info('Generating PDF...');

    try {
      const canvas = await html2canvas(transcriptRef.current, {
        scale: 2,
        backgroundColor: '#ffffff',
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save('activity-transcript.pdf');

      toast.success('PDF generated successfully!');
    } catch (error) {
      toast.error('Failed to generate PDF');
    } finally {
      setIsGenerating(false);
    }
  };

  const shareToLinkedIn = () => {
    const text = `I've completed ${totalHours} hours of campus activities this semester! 🎓`;
    const url = window.location.href;
    const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}&summary=${encodeURIComponent(text)}`;
    
    window.open(linkedInUrl, '_blank', 'width=600,height=600');
    toast.success('Opening LinkedIn share dialog');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Digital Transcript</h1>
          <p className="text-muted-foreground">
            Manage and export your activity transcript
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={shareToLinkedIn}>
            <Share2 className="mr-2 h-4 w-4" />
            Share on LinkedIn
          </Button>
          <Button onClick={generatePDF} disabled={isGenerating}>
            <Download className="mr-2 h-4 w-4" />
            {isGenerating ? 'Generating...' : 'Export PDF'}
          </Button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-border bg-gradient-to-br from-primary/10 to-primary/5 p-6"
        >
          <p className="text-sm font-medium text-muted-foreground">Total Events</p>
          <p className="mt-2 text-3xl font-bold">{events.length}</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-2xl border border-border bg-gradient-to-br from-success/10 to-success/5 p-6"
        >
          <p className="text-sm font-medium text-muted-foreground">Total Hours</p>
          <p className="mt-2 text-3xl font-bold">{totalHours}</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-2xl border border-border bg-gradient-to-br from-warning/10 to-warning/5 p-6"
        >
          <p className="text-sm font-medium text-muted-foreground">Categories</p>
          <p className="mt-2 text-3xl font-bold">
            {new Set(events.map(e => e.category)).size}
          </p>
        </motion.div>
      </div>

      {/* Preview Section */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Draggable List */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="rounded-2xl border border-border bg-card p-6"
        >
          <div className="mb-4 flex items-center gap-2">
            <GripVertical className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold">Reorder Events</h2>
          </div>
          <p className="mb-4 text-sm text-muted-foreground">
            Drag and drop to reorder your activities
          </p>

          <DragDropContext onDragEnd={handleDragEnd}>
            <Droppable droppableId="events">
              {(provided) => (
                <div
                  {...provided.droppableProps}
                  ref={provided.innerRef}
                  className="space-y-2"
                >
                  {events.map((event, index) => (
                    <Draggable
                      key={event.id}
                      draggableId={event.id}
                      index={index}
                    >
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          className={`flex items-center gap-3 rounded-lg border border-border bg-card p-4 transition-all ${
                            snapshot.isDragging ? 'shadow-lg' : ''
                          }`}
                        >
                          <GripVertical className="h-5 w-5 text-muted-foreground" />
                          <div className="flex-1">
                            <p className="font-medium">{event.title}</p>
                            <p className="text-sm text-muted-foreground">
                              {event.date.toLocaleDateString()} • {event.hours}h
                            </p>
                          </div>
                          <Badge variant="outline" className="capitalize">
                            {event.category}
                          </Badge>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>
        </motion.div>

        {/* PDF Preview */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="rounded-2xl border border-border bg-card p-6"
        >
          <div className="mb-4 flex items-center gap-2">
            <Eye className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold">Preview</h2>
          </div>

          <div
            ref={transcriptRef}
            className="rounded-xl border border-border bg-white p-8 text-black"
          >
            <div className="mb-6 text-center">
              <FileText className="mx-auto h-12 w-12 text-indigo-600" />
              <h1 className="mt-4 text-2xl font-bold">Activity Transcript</h1>
              <p className="mt-1 text-sm text-gray-600">Academic Year 2024-2025</p>
            </div>

            <div className="mb-6 rounded-lg bg-indigo-50 p-4">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-sm text-gray-600">Events</p>
                  <p className="text-xl font-bold text-indigo-600">{events.length}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Hours</p>
                  <p className="text-xl font-bold text-indigo-600">{totalHours}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Categories</p>
                  <p className="text-xl font-bold text-indigo-600">
                    {new Set(events.map(e => e.category)).size}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              {events.map((event, index) => (
                <div
                  key={event.id}
                  className="flex items-center justify-between border-b border-gray-200 pb-2"
                >
                  <div className="flex-1">
                    <p className="text-sm font-medium">{event.title}</p>
                    <p className="text-xs text-gray-600">
                      {event.date.toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">{event.hours}h</p>
                    <p className="text-xs capitalize text-gray-600">{event.category}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 border-t border-gray-200 pt-4 text-center">
              <p className="text-xs text-gray-500">
                Generated on {new Date().toLocaleDateString()}
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default DigitalTranscript;
