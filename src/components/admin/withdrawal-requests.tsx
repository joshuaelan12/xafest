"use client"

import { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { mockWithdrawalRequests as initialRequests } from "@/lib/data";
import { Button } from "../ui/button";
import { Badge } from '../ui/badge';
import { useToast } from '@/hooks/use-toast';
import { CheckCircle2, XCircle } from 'lucide-react';

export function WithdrawalRequests() {
    const [requests, setRequests] = useState(initialRequests);
    const { toast } = useToast();

    const handleAction = (id: string, action: 'Approved' | 'Declined') => {
        setRequests(requests.map(req => req.id === id ? { ...req, status: action } : req));
        toast({
            title: `Request ${action}`,
            description: `The withdrawal request has been ${action.toLowerCase()}.`,
        });
    };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Pending Requests</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {requests.map((request) => (
              <TableRow key={request.id}>
                <TableCell className="font-medium">{request.userName}</TableCell>
                <TableCell>{request.amount.toLocaleString()} XAF</TableCell>
                <TableCell>{new Date(request.date).toLocaleDateString()}</TableCell>
                <TableCell>
                    <Badge variant={request.status === 'Pending' ? 'secondary' : request.status === 'Approved' ? 'default' : 'destructive'}>
                        {request.status}
                    </Badge>
                </TableCell>
                <TableCell className="text-right">
                    {request.status === 'Pending' ? (
                        <div className="space-x-2">
                            <Button size="sm" variant="outline" onClick={() => handleAction(request.id, 'Approved')}>
                                <CheckCircle2 className="mr-2 h-4 w-4" />
                                Approve
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => handleAction(request.id, 'Declined')}>
                                <XCircle className="mr-2 h-4 w-4" />
                                Decline
                            </Button>
                        </div>
                    ) : (
                        <span>Processed</span>
                    )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
