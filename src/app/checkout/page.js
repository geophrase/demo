'use client';

import { useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useGeophrase } from '@geophrase/react';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import { CartContext } from '@/context/CartContext';
import { useAuth } from '@/hooks/useAuth';
import { GEOPHRASE_API_KEY, GEOPHRASE_API_KEY_ID, GEOPHRASE_HUB_CODE } from '@/constants/constants';
import Header from '@/components/Header';
import CodeBlock from "@/components/CodeBlock";

export default function Checkout() {
    const router = useRouter();
    const { cartItems } = useContext(CartContext);
    const { phone, login } = useAuth();
    const [address, setAddress] = useState(null);
    const [error, setError] = useState(null);

    const { open } = useGeophrase({
        keyId: GEOPHRASE_API_KEY_ID,
        key: GEOPHRASE_API_KEY,
        hubCode: GEOPHRASE_HUB_CODE,
        theme: 'system',
        phone,
        onSuccess: (result) => {
            setError(null);
            setAddress(result);
            login(result.address.verified_mobile_num);
        },
        onError: (err) => {
            setError(err?.message || 'Could not resolve delivery address.');
        },
        onClose: () => router.push('/cart'),
    });

    useEffect(() => {
        if (!GEOPHRASE_API_KEY) return;
        if (cartItems.length === 0) {
            router.push('/');
        } else {
            open();
        }
    }, [cartItems.length, open, router]);

    if (!GEOPHRASE_API_KEY) {
        return (
            <Box sx={{ p: 4 }}>
                <Typography variant="h6" gutterBottom>Missing API key</Typography>
                <Typography>
                    Set <code>NEXT_PUBLIC_GEOPHRASE_API_KEY</code> in your <code>.env</code> file. See README for setup.
                </Typography>
            </Box>
        );
    }

    if (error && !address) {
        return (
            <Box sx={{ flexGrow: 1 }}>
                <Header title="Select address" backHref="/cart" />
                <Box sx={{ p: 3, maxWidth: 560, mx: 'auto' }}>
                    <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>
                    <Stack direction="row" spacing={2}>
                        <Button
                            variant="contained"
                            onClick={() => {
                                setError(null);
                                open();
                            }}
                        >
                            Try again
                        </Button>
                        <Button variant="outlined" onClick={() => router.push('/cart')}>
                            Back to cart
                        </Button>
                    </Stack>
                </Box>
            </Box>
        );
    }

    if (!address) {
        return <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }} />;
    }

    return (
        <Box sx={{ flexGrow: 1 }}>
            <Header title="Select address" backHref="/cart" />

            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mt: 2, mx: 2 }}>
                <Typography>Geophrase Connect widget successfully handed over address to your application.</Typography>

                <Box sx={{ width: "100%" }}>
                    <CodeBlock codeString={JSON.stringify(address, null, 2)} language="JavaScript" />
                </Box>

                <Alert severity="info" sx={{ mt: 4 }}>
                    The demo ends here. On your website or app, the customer would continue to the next step of your checkout, such as payment.
                </Alert>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 2, alignItems: 'center' }}>
                    <Button variant="contained" href="https://geophrase.com/register">
                        Start free, get ₹500 to use
                    </Button>
                    <Button variant="outlined" href="https://geophrase.com/docs/quick-start">
                        Read the integration guide
                    </Button>
                </Stack>
            </Box>
        </Box>
    );
}
