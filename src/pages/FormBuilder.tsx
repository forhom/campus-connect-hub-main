import { useState } from 'react';
import { motion } from 'framer-motion';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import {
  Plus,
  GripVertical,
  Type,
  ChevronDown,
  Upload,
  Trash2,
  Download,
  Eye,
  Settings,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';

interface FormField {
  id: string;
  type: 'text' | 'dropdown' | 'file';
  label: string;
  required: boolean;
  options?: string[];
  conditionalLogic?: {
    dependsOn: string;
    value: string;
  };
}

const FormBuilder = () => {
  const [fields, setFields] = useState<FormField[]>([
    {
      id: '1',
      type: 'text',
      label: 'Full Name',
      required: true,
    },
  ]);
  const [selectedField, setSelectedField] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const fieldTypes = [
    { type: 'text' as const, icon: Type, label: 'Text Input' },
    { type: 'dropdown' as const, icon: ChevronDown, label: 'Dropdown' },
    { type: 'file' as const, icon: Upload, label: 'File Upload' },
  ];

  const addField = (type: FormField['type']) => {
    const newField: FormField = {
      id: Date.now().toString(),
      type,
      label: `New ${type} field`,
      required: false,
      ...(type === 'dropdown' && { options: ['Option 1', 'Option 2'] }),
    };
    setFields([...fields, newField]);
    setSelectedField(newField.id);
    toast.success('Field added');
  };

  const updateField = (id: string, updates: Partial<FormField>) => {
    setFields(fields.map((f) => (f.id === id ? { ...f, ...updates } : f)));
  };

  const deleteField = (id: string) => {
    setFields(fields.filter((f) => f.id !== id));
    setSelectedField(null);
    toast.success('Field deleted');
  };

  const handleDragEnd = (result: any) => {
    if (!result.destination) return;

    const items = Array.from(fields);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    setFields(items);
  };

  const exportSchema = () => {
    const schema = JSON.stringify(fields, null, 2);
    const blob = new Blob([schema], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'form-schema.json';
    a.click();
    toast.success('Schema exported');
  };

  const importSchema = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e: any) => {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const schema = JSON.parse(event.target?.result as string);
          setFields(schema);
          toast.success('Schema imported');
        } catch (error) {
          toast.error('Invalid schema file');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  const selectedFieldData = fields.find((f) => f.id === selectedField);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Form Builder</h1>
          <p className="text-muted-foreground">
            Create custom registration forms with drag-and-drop
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={importSchema}>
            <Upload className="mr-2 h-4 w-4" />
            Import
          </Button>
          <Button variant="outline" onClick={exportSchema}>
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
          <Button onClick={() => setShowPreview(!showPreview)}>
            <Eye className="mr-2 h-4 w-4" />
            {showPreview ? 'Edit' : 'Preview'}
          </Button>
        </div>
      </div>

      {showPreview ? (
        /* Preview Mode */
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mx-auto max-w-2xl rounded-2xl border border-border bg-card p-8"
        >
          <h2 className="mb-6 text-xl font-bold">Event Registration Form</h2>
          <div className="space-y-6">
            {fields.map((field) => (
              <div key={field.id} className="space-y-2">
                <Label>
                  {field.label}
                  {field.required && <span className="text-destructive">*</span>}
                </Label>
                {field.type === 'text' && (
                  <Input placeholder={`Enter ${field.label.toLowerCase()}`} />
                )}
                {field.type === 'dropdown' && (
                  <select className="w-full rounded-lg border border-border bg-background p-2">
                    <option>Select an option</option>
                    {field.options?.map((opt, i) => (
                      <option key={i}>{opt}</option>
                    ))}
                  </select>
                )}
                {field.type === 'file' && (
                  <div className="flex items-center justify-center rounded-lg border-2 border-dashed border-border p-8">
                    <div className="text-center">
                      <Upload className="mx-auto h-8 w-8 text-muted-foreground" />
                      <p className="mt-2 text-sm text-muted-foreground">
                        Click to upload or drag and drop
                      </p>
                    </div>
                  </div>
                )}
                {field.conditionalLogic && (
                  <p className="text-xs text-muted-foreground">
                    Visible when {field.conditionalLogic.dependsOn} = {field.conditionalLogic.value}
                  </p>
                )}
              </div>
            ))}
            <Button className="w-full">Submit</Button>
          </div>
        </motion.div>
      ) : (
        /* Builder Mode */
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Field Palette */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="rounded-2xl border border-border bg-card p-6"
          >
            <h2 className="mb-4 text-lg font-semibold">Field Palette</h2>
            <div className="space-y-2">
              {fieldTypes.map(({ type, icon: Icon, label }) => (
                <button
                  key={type}
                  onClick={() => addField(type)}
                  className="flex w-full items-center gap-3 rounded-lg border border-border bg-background p-3 transition-all hover:border-primary hover:bg-accent"
                >
                  <Icon className="h-5 w-5 text-primary" />
                  <span className="text-sm font-medium">{label}</span>
                  <Plus className="ml-auto h-4 w-4 text-muted-foreground" />
                </button>
              ))}
            </div>
          </motion.div>

          {/* Form Canvas */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-border bg-card p-6"
          >
            <h2 className="mb-4 text-lg font-semibold">Form Fields</h2>
            <DragDropContext onDragEnd={handleDragEnd}>
              <Droppable droppableId="fields">
                {(provided) => (
                  <div
                    {...provided.droppableProps}
                    ref={provided.innerRef}
                    className="space-y-2"
                  >
                    {fields.map((field, index) => (
                      <Draggable key={field.id} draggableId={field.id} index={index}>
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            onClick={() => setSelectedField(field.id)}
                            className={`flex items-center gap-3 rounded-lg border p-4 transition-all ${
                              selectedField === field.id
                                ? 'border-primary bg-primary/5'
                                : 'border-border bg-card hover:border-primary/50'
                            } ${snapshot.isDragging ? 'shadow-lg' : ''}`}
                          >
                            <GripVertical className="h-5 w-5 text-muted-foreground" />
                            <div className="flex-1">
                              <p className="font-medium">{field.label}</p>
                              <p className="text-xs text-muted-foreground capitalize">
                                {field.type}
                                {field.required && ' • Required'}
                              </p>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteField(field.id);
                              }}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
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

          {/* Field Settings */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="rounded-2xl border border-border bg-card p-6"
          >
            <div className="mb-4 flex items-center gap-2">
              <Settings className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-semibold">Field Settings</h2>
            </div>

            {selectedFieldData ? (
              <div className="space-y-4">
                <div>
                  <Label>Label</Label>
                  <Input
                    value={selectedFieldData.label}
                    onChange={(e) =>
                      updateField(selectedFieldData.id, { label: e.target.value })
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label>Required</Label>
                  <Switch
                    checked={selectedFieldData.required}
                    onCheckedChange={(checked) =>
                      updateField(selectedFieldData.id, { required: checked })
                    }
                  />
                </div>

                {selectedFieldData.type === 'dropdown' && (
                  <div>
                    <Label>Options</Label>
                    <div className="space-y-2">
                      {selectedFieldData.options?.map((opt, i) => (
                        <Input
                          key={i}
                          value={opt}
                          onChange={(e) => {
                            const newOptions = [...(selectedFieldData.options || [])];
                            newOptions[i] = e.target.value;
                            updateField(selectedFieldData.id, { options: newOptions });
                          }}
                        />
                      ))}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const newOptions = [
                            ...(selectedFieldData.options || []),
                            `Option ${(selectedFieldData.options?.length || 0) + 1}`,
                          ];
                          updateField(selectedFieldData.id, { options: newOptions });
                        }}
                      >
                        Add Option
                      </Button>
                    </div>
                  </div>
                )}

                <div className="rounded-lg border border-border bg-muted p-4">
                  <Label className="mb-2">Conditional Logic</Label>
                  <p className="text-xs text-muted-foreground">
                    Show this field only when certain conditions are met
                  </p>
                  <Button variant="outline" size="sm" className="mt-2">
                    Add Condition
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex h-48 items-center justify-center text-center text-muted-foreground">
                <p>Select a field to configure</p>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default FormBuilder;
