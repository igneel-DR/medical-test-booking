import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Toaster } from "@/components/ui/sonner";
import axios from 'axios';
import { toast } from 'sonner';

interface Test {
  id: number;
  name: string;
  description: string;
  price: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

interface TestFormData {
  id?: number;
  name: string;
  description: string;
  price: number;
  is_active: boolean;
}

interface FormErrors {
  name?: string;
  description?: string;
  price?: string;
  is_active?: string;
}

interface TestFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  test: Test | null;
  onSuccess: () => void;
}

// Replace Inertia useForm with a simple state approach
interface TestFormState extends TestFormData {}

const TestFormModal: React.FC<TestFormModalProps> = ({
  isOpen,
  onClose,
  test,
  onSuccess,
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [data, setData] = useState<TestFormState>({
    id: test?.id,
    name: test?.name || '',
    description: test?.description || '',
    price: test?.price || 0,
    is_active: test?.is_active ?? true,
  });

  // Reset form when test prop changes
  useEffect(() => {
    if (test) {
      setData({
        id: test.id,
        name: test.name,
        description: test.description,
        price: test.price,
        is_active: test.is_active,
      });
    } else {
      setData({
        name: '',
        description: '',
        price: 0,
        is_active: true,
      });
    }
    setErrors({});
  }, [test, isOpen]);

  // Handle input change
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setData({ ...data, [name]: value });
  };

  // Handle checkbox change
  const handleCheckboxChange = (checked: boolean) => {
    setData({ ...data, is_active: checked });
  };

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrors({});

    // Format price as number
    const formData = {
      ...data,
      price: parseFloat(data.price.toString()),
    };

    // Determine if we're creating or updating
    const isEditing = !!formData.id;
    const url = isEditing 
      ? route('admin.tests.update', formData.id)
      : route('admin.tests.store');
    const method = isEditing ? 'put' : 'post';

    // Submit the form
    axios[method](url, formData)
      .then(response => {
        setIsSubmitting(false);
        toast.success(`Test ${isEditing ? 'updated' : 'created'} successfully`);
        onSuccess();
      })
      .catch(error => {
        setIsSubmitting(false);
        if (error.response?.data?.errors) {
          setErrors(error.response.data.errors);
          toast.error("Please check the form for errors");
        } else {
          toast.error(`Failed to ${isEditing ? 'update' : 'create'} test`);
        }
      });
  };

  return (
    <Dialog open={isOpen} onOpenChange={open => !isSubmitting && !open && onClose()}>
      <DialogContent className="sm:max-w-[600px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{test ? 'Edit Test' : 'Add New Test'}</DialogTitle>
            <DialogDescription>
              {test 
                ? 'Update the test information in the form below.'
                : 'Fill in the information below to create a new test.'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            {/* Test Name */}
            <div className="grid grid-cols-4 items-start gap-4">
              <Label htmlFor="name" className="text-right pt-2">
                Name <span className="text-red-500">*</span>
              </Label>
              <div className="col-span-3 space-y-1">
                <Input
                  id="name"
                  name="name"
                  value={data.name}
                  onChange={handleChange}
                  className={errors.name ? 'border-red-500' : ''}
                  placeholder="CBC Blood Test"
                  disabled={isSubmitting}
                />
                {errors.name && (
                  <p className="text-sm text-red-500">{errors.name}</p>
                )}
              </div>
            </div>

            {/* Description */}
            <div className="grid grid-cols-4 items-start gap-4">
              <Label htmlFor="description" className="text-right pt-2">
                Description <span className="text-red-500">*</span>
              </Label>
              <div className="col-span-3 space-y-1">
                <Textarea
                  id="description"
                  name="description"
                  value={data.description}
                  onChange={handleChange}
                  className={errors.description ? 'border-red-500' : ''}
                  placeholder="Complete Blood Count test includes..."
                  rows={4}
                  disabled={isSubmitting}
                />
                {errors.description && (
                  <p className="text-sm text-red-500">{errors.description}</p>
                )}
              </div>
            </div>

            {/* Price */}
            <div className="grid grid-cols-4 items-start gap-4">
              <Label htmlFor="price" className="text-right pt-2">
                Price ($) <span className="text-red-500">*</span>
              </Label>
              <div className="col-span-3 space-y-1">
                <Input
                  id="price"
                  name="price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={data.price}
                  onChange={handleChange}
                  className={errors.price ? 'border-red-500' : ''}
                  placeholder="49.99"
                  disabled={isSubmitting}
                />
                {errors.price && (
                  <p className="text-sm text-red-500">{errors.price}</p>
                )}
              </div>
            </div>

            {/* Status */}
            <div className="grid grid-cols-4 items-start gap-4">
              <Label htmlFor="is_active" className="text-right pt-2">
                Status
              </Label>
              <div className="col-span-3 flex items-center space-x-2">
                <Checkbox
                  id="is_active"
                  checked={data.is_active}
                  onCheckedChange={handleCheckboxChange}
                  disabled={isSubmitting}
                />
                <Label htmlFor="is_active" className="font-normal">
                  Active (available for booking)
                </Label>
                {errors.is_active && (
                  <p className="text-sm text-red-500">{errors.is_active}</p>
                )}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : test ? 'Update Test' : 'Create Test'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default TestFormModal; 